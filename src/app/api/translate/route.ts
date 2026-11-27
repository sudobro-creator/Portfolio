import { NextResponse } from "next/server";
import {
  GoogleGenAI,
  ThinkingLevel,
} from "@google/genai";

/* ================================================================
   RUNTIME
================================================================ */

export const runtime = "nodejs";

/* ================================================================
   LIMITS
================================================================ */

const MAX_TEXT_ITEMS = 500;
const MAX_TOTAL_CHARACTERS = 100000;

/* ================================================================
   SUPPORTED LANGUAGES
================================================================ */

const supportedLanguages = {
  fr: "French",
  de: "German",
} as const;

type TargetLanguage =
  keyof typeof supportedLanguages;

/* ================================================================
   REQUEST BODY
================================================================ */

type RequestBody = {
  targetLanguage?: string;
  pathname?: string;
  texts?: unknown;
};

/* ================================================================
   TRANSLATION RESPONSE
================================================================ */

type TranslationResult = {
  translations: string[];
};

/* ================================================================
   SERVER CACHE

   Keeps recent translations in memory while the server
   instance is warm, so popular strings (navigation, footer)
   aren't sent to Gemini again for every visitor.
================================================================ */

const MAX_CACHE_ENTRIES = 5000;

const serverCache =
  new Map<string, string>();

function cacheKey(
  language: TargetLanguage,
  text: string
) {
  return `${language}\u0000${text}`;
}

function remember(
  language: TargetLanguage,
  text: string,
  translation: string
) {
  if (
    serverCache.size >=
    MAX_CACHE_ENTRIES
  ) {
    const oldest =
      serverCache.keys().next().value;

    if (oldest !== undefined) {
      serverCache.delete(oldest);
    }
  }

  serverCache.set(
    cacheKey(language, text),
    translation
  );
}


/* ================================================================
   MODEL FALLBACK

   Fast models that support structured JSON output. They are
   tried in order after GEMINI_TRANSLATION_MODEL.
================================================================ */

const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
];


// How long to skip a model after it was busy or failed.
const MODEL_COOLDOWN_MS = 5 * 60 * 1000;

// Give up on one model and try the next after this long.
const MODEL_TIMEOUT_MS = 20000;

const modelCooldowns =
  new Map<string, number>();


/*
 * Busy (503), over quota (429), retired (404) or a server
 * error (500): worth trying the next model.
 */

function shouldTryNextModel(
  error: unknown
) {
  const message =
    error instanceof Error
      ? error.message
      : String(error);

  return /"code":\s*(404|429|500|503|504)|UNAVAILABLE|RESOURCE_EXHAUSTED|NOT_FOUND|DEADLINE_EXCEEDED|timed? ?out|aborted/i.test(
    message
  );
}


async function generateWithFallback(
  ai: GoogleGenAI,
  models: string[],
  prompt: string,
  schema: Record<string, unknown>
) {
  let lastError: unknown;

  const available =
    models.filter(
      (model) =>
        (modelCooldowns.get(model) ?? 0) <
        Date.now()
    );

  // If every model is cooling down, try them all anyway.

  for (const model of available.length > 0 ? available : models) {
    try {
      return await ai.models.generateContent({
        model,

        contents: prompt,

        config: {
          // We move on to the next model ourselves,
          // so don't let the SDK retry a busy one.
          httpOptions: {
            timeout: MODEL_TIMEOUT_MS,

            retryOptions: {
              attempts: 1,
            },
          },

          temperature: 0.2,

          // Translation doesn't need deep reasoning,
          // and low thinking keeps responses fast.
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },

          responseMimeType:
            "application/json",

          responseJsonSchema:
            schema,
        },
      });
    } catch (error) {
      lastError = error;

      if (!shouldTryNextModel(error)) {
        throw error;
      }

      modelCooldowns.set(
        model,
        Date.now() + MODEL_COOLDOWN_MS
      );

      console.warn(
        `Translation model ${model} unavailable, trying the next one.`
      );
    }
  }

  throw lastError;
}


/* ================================================================
   LANGUAGE VALIDATION
================================================================ */

function isTargetLanguage(
  value: string
): value is TargetLanguage {
  return (
    value === "fr" ||
    value === "de"
  );
}

/* ================================================================
   TEXT VALIDATION
================================================================ */

function validateTexts(
  value: unknown
): value is string[] {
  if (!Array.isArray(value)) {
    return false;
  }

  if (
    value.length === 0 ||
    value.length > MAX_TEXT_ITEMS
  ) {
    return false;
  }

  return value.every((item) => {
    return (
      typeof item === "string" &&
      item.length > 0 &&
      item.length <= 20000
    );
  });
}

/* ================================================================
   EXTRACT JSON

   Gemini is instructed to return JSON only.

   This helper also protects us in case Gemini wraps the JSON
   inside a markdown code block.
================================================================ */

function extractJson(
  value: string
): unknown {
  let cleaned = value.trim();

  if (
    cleaned.startsWith("```json")
  ) {
    cleaned = cleaned
      .replace(/^```json\s*/i, "")
      .replace(/\s*```$/, "");
  } else if (
    cleaned.startsWith("```")
  ) {
    cleaned = cleaned
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");
  }

  return JSON.parse(cleaned);
}

/* ================================================================
   POST
================================================================ */

export async function POST(
  request: Request
) {
  try {
    /* ============================================================
       API KEY
    ============================================================ */

    const apiKey =
      process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured on the server.",
        },
        {
          status: 500,
        }
      );
    }

    /* ============================================================
       REQUEST BODY
    ============================================================ */

    const body: RequestBody =
      await request.json();

    /* ============================================================
       LANGUAGE
    ============================================================ */

    const targetLanguage =
      body.targetLanguage;

    if (
      typeof targetLanguage !== "string" ||
      !isTargetLanguage(
        targetLanguage
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Unsupported target language.",
        },
        {
          status: 400,
        }
      );
    }

    /* ============================================================
       TEXT
    ============================================================ */

    if (
      !validateTexts(
        body.texts
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid translation text array.",
        },
        {
          status: 400,
        }
      );
    }

    const requestedTexts =
      body.texts;

    /* ============================================================
       TOTAL CHARACTER COUNT
    ============================================================ */

    const totalCharacters =
      requestedTexts.reduce(
        (total, text) => {
          return (
            total +
            text.length
          );
        },
        0
      );

    if (
      totalCharacters >
      MAX_TOTAL_CHARACTERS
    ) {
      return NextResponse.json(
        {
          error:
            "This page contains too much text to translate in one request.",
        },
        {
          status: 413,
        }
      );
    }

    /* ============================================================
       LANGUAGE NAME
    ============================================================ */

    const targetLanguageName =
      supportedLanguages[
        targetLanguage
      ];

    /* ============================================================
       ONLY TRANSLATE WHAT ISN'T CACHED
    ============================================================ */

    const texts =
      Array.from(
        new Set(
          requestedTexts.filter(
            (text) =>
              !serverCache.has(
                cacheKey(
                  targetLanguage,
                  text
                )
              )
          )
        )
      );


    const respondFromCache =
      () =>
        NextResponse.json({
          translations:
            requestedTexts.map(
              (text) =>
                serverCache.get(
                  cacheKey(
                    targetLanguage,
                    text
                  )
                ) ?? text
            ),
        } satisfies TranslationResult);


    if (
      texts.length === 0
    ) {
      return respondFromCache();
    }


    /* ============================================================
       GEMINI CLIENT
    ============================================================ */

    const ai =
      new GoogleGenAI({
        apiKey,
      });

    /* ============================================================
       MODELS

       Your configured model is tried first. If it is busy,
       over quota or unavailable, the next one is used.
    ============================================================ */

    const models =
      Array.from(
        new Set(
          [
            process.env
              .GEMINI_TRANSLATION_MODEL,
            ...FALLBACK_MODELS,
          ].filter(
            (model): model is string =>
              Boolean(model)
          )
        )
      );

    /* ============================================================
       PAGE TRANSLATION PROMPT
    ============================================================ */

    const prompt = `
You are the automatic translation engine for GIZKIDESIGNS, a professional product design and visual design portfolio website.

Your task is to translate the supplied English website text into ${targetLanguageName}.

You are receiving ALL unique text strings from one webpage in a single request.

STRICT RULES:

1. Translate naturally and professionally into ${targetLanguageName}.

2. Preserve the original meaning and tone.

3. Keep short interface labels concise.

4. Do not translate word-for-word when a more natural ${targetLanguageName} phrase exists.

5. DO NOT translate:
   - GIZKIDESIGNS
   - Gizkidesigns
   - company names
   - product names
   - brand names
   - personal names
   - URLs
   - email addresses
   - currency values
   - numbers
   - years
   - technical product names
   - proper nouns that should remain unchanged.

6. Translate normal website content including:
   - navigation labels
   - headings
   - paragraphs
   - buttons
   - calls to action
   - design categories
   - case-study section names
   - case-study descriptions
   - general interface copy.

7. Preserve punctuation where appropriate.

8. Keep slashes, @handles, file paths and anything that looks like a username exactly as written. Never URL-encode text.

9. Use the established terms for design work. In German, "Product Design" is "Produktdesign" and "Design System" is "Designsystem". In French, "Product Design" is "Design produit" and "case study" is "étude de cas".

10. The input is a JSON object whose keys are numbers ("0", "1", "2" …) and whose values are the English strings.

11. Return a JSON object with exactly the same keys, where each value is the translation of the string with that key.

12. Never combine, split, skip or reorder strings. If a string should remain unchanged, return it exactly as given.

13. Return only the JSON object, with no explanations, notes or markdown.

Current website route:
${body.pathname || "/"}

Page text:

${JSON.stringify(
  Object.fromEntries(
    texts.map(
      (text, index) => [
        String(index),
        text,
      ]
    )
  )
)}
`.trim();

    /* ============================================================
       ONE GEMINI REQUEST

       Structured output makes Gemini return JSON
       that matches the schema below.
    ============================================================ */

    const response =
      await generateWithFallback(
        ai,
        models,
        prompt,
        {
          type: "object",

          // One required key per string, so the model
          // can't skip or merge any of them.
          properties:
            Object.fromEntries(
              texts.map(
                (_, index) => [
                  String(index),
                  {
                    type: "string",
                  },
                ]
              )
            ),

          required:
            texts.map(
              (_, index) =>
                String(index)
            ),

          additionalProperties: false,
        }
      );

    /* ============================================================
       RESPONSE
    ============================================================ */

    const responseText =
      response.text;

    if (!responseText) {
      throw new Error(
        "Gemini returned no translation output."
      );
    }

    /* ============================================================
       PARSE RESPONSE
    ============================================================ */

    const parsed =
      extractJson(
        responseText
      );

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      throw new Error(
        "Gemini returned invalid JSON."
      );
    }

    /* ============================================================
       MATCH EACH TRANSLATION TO ITS SOURCE BY KEY

       If a value is ever missing, keep the English
       rather than failing the whole page.
    ============================================================ */

    const byKey =
      parsed as Record<string, unknown>;

    const translations =
      texts.map(
        (text, index) => {
          const value =
            byKey[String(index)];

          return typeof value === "string" &&
            value.trim()
            ? value
            : text;
        }
      );

    /* ============================================================
       SUCCESS
    ============================================================ */

    texts.forEach(
      (text, index) => {
        remember(
          targetLanguage,
          text,
          translations[index]
        );
      }
    );

    return respondFromCache();
  } catch (error) {
    /* ============================================================
       SERVER ERROR
    ============================================================ */

    console.error(
      "Gemini translation API error:",
      error
    );

    let message =
      "Unable to translate this page right now.";

    if (
      error instanceof Error
    ) {
      console.error(
        "Gemini error message:",
        error.message
      );

      message =
        error.message;
    }

    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV ===
          "development"
            ? message
            : "Unable to translate this page right now.",
      },
      {
        status: 500,
      }
    );
  }
}
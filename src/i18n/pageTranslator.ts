import type { Language } from "./types";

/* ================================================================
   PAGE TRANSLATOR

   The site is written in English. When another language is
   selected, every visible text on the page (and the accessible
   attributes below) is translated in place.

   - Every text node remembers its original English, so
     switching back to English restores it instantly, and text
     that is already translated is never sent again.
   - Translations are kept in a per-language dictionary in
     localStorage, so each string is only translated once.
   - A MutationObserver (see PageTranslator.tsx) re-runs the
     translator whenever new content appears: page changes,
     menus, lightboxes, filtered galleries and so on.
================================================================ */

type TargetLanguage = Exclude<Language, "en">;

type TranslationResponse = {
  translations: string[];
};

/* ================================================================
   CONSTANTS
================================================================ */

const DICTIONARY_PREFIX = "gizki-translations:v2";

// Strings per request, so long pages are split into
// several smaller, more reliable requests.
const BATCH_SIZE = 120;

const ignoredTags = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "CODE",
  "PRE",
  "SVG",
  "PATH",
  "VIDEO",
  "AUDIO",
  "IFRAME",
  "TEXTAREA",
]);

const translatableAttributes = [
  "aria-label",
  "title",
  "placeholder",
  "alt",
] as const;

/* ================================================================
   STATE
================================================================ */

type TextState = {
  original: string;
  applied: string;
};

const textStates = new WeakMap<Text, TextState>();
const translatedTexts = new Set<Text>();

const attributeStates = new WeakMap<
  Element,
  Map<string, TextState>
>();
const translatedElements = new Set<Element>();

const dictionaries = new Map<
  TargetLanguage,
  Map<string, string>
>();

/* ================================================================
   HELPERS
================================================================ */

function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function hasLetters(value: string): boolean {
  return /\p{L}/u.test(value);
}

function shouldIgnoreElement(
  element: Element | null
): boolean {
  if (!element) {
    return true;
  }

  if (ignoredTags.has(element.tagName)) {
    return true;
  }

  return Boolean(
    element.closest(
      "[data-no-translate], [contenteditable='true'], svg"
    )
  );
}

/* ================================================================
   DICTIONARY
================================================================ */

function dictionaryKey(language: TargetLanguage) {
  return `${DICTIONARY_PREFIX}:${language}`;
}

function getDictionary(
  language: TargetLanguage
): Map<string, string> {
  const existing = dictionaries.get(language);

  if (existing) {
    return existing;
  }

  const dictionary = new Map<string, string>();

  try {
    const raw = window.localStorage.getItem(
      dictionaryKey(language)
    );

    if (raw) {
      const parsed = JSON.parse(raw) as Record<
        string,
        string
      >;

      Object.entries(parsed).forEach(
        ([source, translated]) => {
          if (typeof translated === "string") {
            dictionary.set(source, translated);
          }
        }
      );
    }
  } catch {
    // A broken or blocked cache just means we translate again.
  }

  dictionaries.set(language, dictionary);

  return dictionary;
}

function saveDictionary(language: TargetLanguage) {
  try {
    window.localStorage.setItem(
      dictionaryKey(language),
      JSON.stringify(
        Object.fromEntries(getDictionary(language))
      )
    );
  } catch {
    // Storage may be full or blocked; translation still works.
  }
}

/* ================================================================
   COLLECT

   Each entry knows its English source and how to write a
   translated value back to the page.
================================================================ */

type Entry = {
  source: string;
  apply: (translated: string) => void;
};

function collectTextEntries(root: Element): Entry[] {
  const entries: Entry[] = [];

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        if (shouldIgnoreElement(node.parentElement)) {
          return NodeFilter.FILTER_REJECT;
        }

        const normalized = normalizeText(
          node.nodeValue ?? ""
        );

        return normalized && hasLetters(normalized)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      },
    }
  );

  let current = walker.nextNode();

  while (current) {
    const node = current as Text;
    const raw = node.nodeValue ?? "";
    const state = textStates.get(node);

    /*
     * If the node still shows our translation, its source is
     * the English we stored. Otherwise React has rendered new
     * English text into it, so that becomes the new source.
     */

    const source =
      state && raw === state.applied
        ? state.original
        : raw;

    const normalized = normalizeText(source);
    const prefix = source.match(/^\s*/)?.[0] ?? "";
    const suffix = source.match(/\s*$/)?.[0] ?? "";

    entries.push({
      source: normalized,
      apply: (translated) => {
        const value = `${prefix}${translated}${suffix}`;

        textStates.set(node, {
          original: source,
          applied: value,
        });

        translatedTexts.add(node);

        if (node.nodeValue !== value) {
          node.nodeValue = value;
        }
      },
    });

    current = walker.nextNode();
  }

  return entries;
}

function collectAttributeEntries(root: Element): Entry[] {
  const entries: Entry[] = [];

  const selector = translatableAttributes
    .map((attribute) => `[${attribute}]`)
    .join(",");

  const elements = [
    ...(root.matches(selector) ? [root] : []),
    ...Array.from(root.querySelectorAll(selector)),
  ];

  elements.forEach((element) => {
    if (shouldIgnoreElement(element)) {
      return;
    }

    translatableAttributes.forEach((attribute) => {
      const raw = element.getAttribute(attribute);

      if (!raw || !hasLetters(raw)) {
        return;
      }

      const states =
        attributeStates.get(element) ??
        new Map<string, TextState>();

      const state = states.get(attribute);

      const source =
        state && raw === state.applied
          ? state.original
          : raw;

      entries.push({
        source: normalizeText(source),
        apply: (translated) => {
          states.set(attribute, {
            original: source,
            applied: translated,
          });

          attributeStates.set(element, states);
          translatedElements.add(element);

          if (element.getAttribute(attribute) !== translated) {
            element.setAttribute(attribute, translated);
          }
        },
      });
    });
  });

  return entries;
}

/* ================================================================
   FETCH MISSING TRANSLATIONS
================================================================ */

async function fetchTranslations(
  texts: string[],
  language: TargetLanguage,
  signal?: AbortSignal
): Promise<string[]> {
  const response = await fetch("/api/translate", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      targetLanguage: language,
      pathname: window.location.pathname,
      texts,
    }),

    signal,
  });

  if (!response.ok) {
    let message = `Translation failed with status ${response.status}.`;

    try {
      const errorBody = (await response.json()) as {
        error?: string;
      };

      if (errorBody.error) {
        message = errorBody.error;
      }
    } catch {
      // Keep the default message.
    }

    throw new Error(message);
  }

  const data = (await response.json()) as TranslationResponse;

  if (
    !Array.isArray(data.translations) ||
    data.translations.length !== texts.length ||
    !data.translations.every(
      (translation) => typeof translation === "string"
    )
  ) {
    throw new Error(
      "The translation service returned an invalid response."
    );
  }

  return data.translations;
}

/* ================================================================
   TRANSLATE PAGE

   Returns true if it had to call the translation service.
================================================================ */

export async function translatePage({
  language,
  signal,
  cachedOnly = false,
}: {
  language: TargetLanguage;
  signal?: AbortSignal;

  // Apply known translations without calling the service.
  cachedOnly?: boolean;
}): Promise<boolean> {
  const root = document.body;

  if (!root) {
    return false;
  }

  // Forget nodes that have left the page.

  translatedTexts.forEach((node) => {
    if (!node.isConnected) {
      translatedTexts.delete(node);
    }
  });

  translatedElements.forEach((element) => {
    if (!element.isConnected) {
      translatedElements.delete(element);
    }
  });

  const entries = [
    ...collectTextEntries(root),
    ...collectAttributeEntries(root),
  ];

  if (entries.length === 0) {
    return false;
  }

  const dictionary = getDictionary(language);

  const missing = Array.from(
    new Set(
      entries
        .map((entry) => entry.source)
        .filter((source) => !dictionary.has(source))
    )
  );

  /*
   * Apply everything we already know straight away,
   * so cached pages switch language instantly.
   */

  const applyKnown = () => {
    entries.forEach((entry) => {
      const translated = dictionary.get(entry.source);

      if (translated !== undefined) {
        entry.apply(translated);
      }
    });
  };

  applyKnown();

  if (
    missing.length === 0 ||
    cachedOnly
  ) {
    return false;
  }

  for (
    let start = 0;
    start < missing.length;
    start += BATCH_SIZE
  ) {
    const batch = missing.slice(start, start + BATCH_SIZE);

    const translations = await fetchTranslations(
      batch,
      language,
      signal
    );

    batch.forEach((source, index) => {
      dictionary.set(source, translations[index]);
    });

    saveDictionary(language);

    // Show each batch as soon as it arrives.
    applyKnown();
  }

  return true;
}

/* ================================================================
   RESTORE ENGLISH
================================================================ */

export function restoreEnglish() {
  translatedTexts.forEach((node) => {
    const state = textStates.get(node);

    if (
      state &&
      node.isConnected &&
      node.nodeValue === state.applied
    ) {
      node.nodeValue = state.original;
    }

    textStates.delete(node);
  });

  translatedTexts.clear();

  translatedElements.forEach((element) => {
    const states = attributeStates.get(element);

    states?.forEach((state, attribute) => {
      if (
        element.isConnected &&
        element.getAttribute(attribute) === state.applied
      ) {
        element.setAttribute(attribute, state.original);
      }
    });

    attributeStates.delete(element);
  });

  translatedElements.clear();
}

"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  usePathname,
} from "next/navigation";

import {
  useLanguage,
} from "@/i18n/LanguageProvider";

import {
  restoreEnglish,
  translatePage,
} from "@/i18n/pageTranslator";


/*
 * Set by the inline script in layout.tsx so a visitor who chose
 * French or German doesn't see a flash of English on load.
 */

const PENDING_CLASS =
  "translation-pending";


function revealPage() {
  document
    .documentElement
    .classList
    .remove(
      PENDING_CLASS
    );
}


export default function PageTranslator() {
  const pathname =
    usePathname();


  const {
    language,
    isReady,
  } =
    useLanguage();


  const [
    translating,
    setTranslating,
  ] =
    useState(false);


  useEffect(() => {
    if (!isReady) {
      return;
    }


    /*
     * English is the source language:
     * put every original text back.
     */

    if (
      language === "en"
    ) {
      restoreEnglish();

      revealPage();

      return;
    }


    const controller =
      new AbortController();

    let running = false;

    let runAgain = false;

    let debounce:
      ReturnType<typeof setTimeout> | undefined;

    /*
     * After a failed request, wait before calling the
     * service again so a broken connection or missing key
     * doesn't send a request on every page change.
     */

    let retryAfter = 0;


    /*
     * One pass at a time. Changes that arrive while a pass
     * is running trigger exactly one more pass afterwards.
     */

    const run =
      async () => {

        if (running) {
          runAgain = true;

          return;
        }


        running = true;


        try {
          do {
            runAgain = false;


            const pass =
              translatePage({
                language,
                signal:
                  controller.signal,
                cachedOnly:
                  Date.now() < retryAfter,
              });


            // Only show the indicator if we have to wait
            // for the translation service.

            const indicator =
              setTimeout(
                () => {
                  setTranslating(true);
                },
                150
              );


            try {
              await pass;
            } finally {
              clearTimeout(indicator);
            }

          } while (
            runAgain &&
            !controller.signal.aborted
          );

        } catch (error) {

          if (
            !(
              error instanceof
                DOMException &&
              error.name ===
                "AbortError"
            )
          ) {
            retryAfter =
              Date.now() + 30000;

            console.error(
              "Page translation failed:",
              error
            );
          }

        } finally {

          running = false;

          setTranslating(false);

          revealPage();

        }
      };


    /*
     * Translate anything new that React renders:
     * page changes, menus, lightboxes, filtered galleries.
     */

    const observer =
      new MutationObserver(() => {

        clearTimeout(debounce);

        debounce =
          setTimeout(
            run,
            120
          );

      });


    observer.observe(
      document.body,
      {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [
          "aria-label",
          "title",
          "placeholder",
          "alt",
        ],
      }
    );


    run();


    return () => {
      observer.disconnect();

      clearTimeout(debounce);

      controller.abort();
    };

  }, [
    language,
    pathname,
    isReady,
  ]);


  return (
    <div
      className={`translation-status ${
        translating
          ? "active"
          : ""
      }`}
      aria-live="polite"
      aria-hidden={
        !translating
      }
      data-no-translate
    >
      <span className="translation-status-dot" />
    </div>
  );
}

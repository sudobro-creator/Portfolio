"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";


/* ================================================================
   PRELOADER

   Shown whenever the homepage is opened or reloaded:
   two soft pink glows drift to the corners → GIZKIDESIGNS
   blurs into focus → the subtitle decodes, then re-decodes
   into a second line → the panel slides up to reveal the site.

   Everything except the decoding is pure CSS (see PRELOADER in
   globals.css), so it starts before React loads. The inline
   script in layout.tsx adds "preloader-skip" to <html> when a
   load starts on any other page, which hides it at once.
   Moving between pages inside the site never reloads the
   layout, so it doesn't replay then either.
================================================================ */

const PHRASES = [
  "I design products,",
  "then build them with AI agents.",
];

// Seconds into the CSS timeline.
const PHRASE_STARTS = [1.7, 2.9];

const DECODE_DURATION = 0.8;

const PRELOADER_DURATION = 5000;

const PRELOADER_DURATION_REDUCED = 1800;

const SCRAMBLE_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#%&*+=/<>";


function randomChar() {
  return SCRAMBLE_CHARS[
    Math.floor(
      Math.random() *
        SCRAMBLE_CHARS.length
    )
  ];
}


/*
 * When the CSS timeline started, on the performance.now()
 * clock. CSS animations begin at first paint rather than at
 * navigation, so the JavaScript parts count from here.
 */
function timelineStart(
  element: Element | null
) {
  const start =
    element
      ?.closest(".preloader")
      ?.getAnimations()[0]
      ?.startTime;

  return typeof start === "number"
    ? start
    : performance.now();
}


/*
 * Text at `progress` (0–1) of the way from `from` to `to`.
 * Each letter settles at its own moment, left to right;
 * until then it flickers through random characters.
 */
function decode(
  from: string,
  to: string,
  progress: number
) {
  const length =
    Math.max(
      from.length,
      to.length
    );

  let text = "";

  for (
    let index = 0;
    index < length;
    index++
  ) {
    const settleAt =
      0.3 +
      (index / length) * 0.7;

    const leaveAt =
      (index / length) * 0.3;

    const target =
      to[index] ?? "";

    if (progress >= settleAt) {
      text += target;
    } else if (progress < leaveAt) {
      text += from[index] ?? "";
    } else if (
      target === " " ||
      (target === "" && !from[index])
    ) {
      text += target;
    } else {
      text += randomChar();
    }
  }

  return text;
}


/* ================================================================
   SUBTITLE

   Runs on the CSS clock, so if React loads late it jumps to
   the right point instead of starting over.
================================================================ */

function DecodingSubtitle() {
  const ref =
    useRef<HTMLParagraphElement>(null);


  useEffect(() => {
    const element =
      ref.current;

    if (!element) {
      return;
    }


    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      element.textContent =
        PHRASES[1];

      return;
    }


    const start =
      timelineStart(element);

    let frame = 0;


    const tick = () => {
      const seconds =
        (performance.now() - start) / 1000;

      let text = "";

      for (
        let index = 0;
        index < PHRASES.length;
        index++
      ) {
        const progress =
          (seconds - PHRASE_STARTS[index]) /
          DECODE_DURATION;

        if (progress <= 0) {
          break;
        }

        text = decode(
          PHRASES[index - 1] ?? "",
          PHRASES[index],
          Math.min(progress, 1)
        );
      }

      element.textContent =
        text;


      const end =
        PHRASE_STARTS[PHRASE_STARTS.length - 1] +
        DECODE_DURATION;

      if (seconds < end) {
        frame =
          requestAnimationFrame(tick);
      }
    };


    frame =
      requestAnimationFrame(tick);


    return () => {
      cancelAnimationFrame(
        frame
      );
    };
  }, []);


  // Server render shows the first line; it fades in on its own
  // in case JavaScript is slow or never runs.
  return (
    <p
      ref={ref}
      className="preloader-subtitle"
    >
      {PHRASES[0]}
    </p>
  );
}


export default function Preloader() {
  const ref =
    useRef<HTMLDivElement>(null);

  const [
    done,
    setDone,
  ] =
    useState(false);


  useEffect(() => {
    const root =
      document.documentElement;


    if (
      root.classList.contains(
        "preloader-skip"
      )
    ) {
      setDone(true);

      return;
    }


    const reduced =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;


    const elapsed =
      performance.now() -
      timelineStart(ref.current);

    const remaining =
      Math.max(
        0,
        (reduced
          ? PRELOADER_DURATION_REDUCED
          : PRELOADER_DURATION) -
          elapsed
      );


    const timer =
      window.setTimeout(
        () => {
          root.classList.remove(
            "preloader-open"
          );

          setDone(true);
        },
        remaining
      );


    return () => {
      window.clearTimeout(
        timer
      );
    };
  }, []);


  if (done) {
    return null;
  }


  return (
    <div
      ref={ref}
      className="preloader"
      aria-hidden="true"
      data-no-translate
    >

      <span className="preloader-glow preloader-glow-top" />

      <span className="preloader-glow preloader-glow-bottom" />


      <div className="preloader-content">

        <p className="preloader-name">
          {Array.from("GIZKIDESIGNS").map(
            (char, index) => {
              const style = {
                "--i": index,
              } as CSSProperties;

              return (
                <span
                  key={index}
                  className="preloader-char"
                  style={style}
                >
                  {char}
                </span>
              );
            }
          )}
        </p>


        <DecodingSubtitle />

      </div>

    </div>
  );
}

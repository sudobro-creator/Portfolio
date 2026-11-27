"use client";

import {
  useEffect,
} from "react";

import {
  playClickSound,
} from "./clickSound";


/* ================================================================
   NAVIGATION SOUND

   Plays the click sound whenever a link takes the visitor
   to a different page on this site.
================================================================ */

export default function NavigationSound() {

  useEffect(() => {

    const handleClick = (
      event: MouseEvent
    ) => {

      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }


      const link =
        (event.target as Element | null)
          ?.closest?.("a");


      if (
        !link ||
        !link.href ||
        link.target === "_blank" ||
        link.hasAttribute("download")
      ) {
        return;
      }


      const url =
        new URL(link.href);


      if (
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname
      ) {
        return;
      }


      playClickSound();

    };


    /*
     * Capture phase, so we read the current page
     * before the router changes it.
     */

    document.addEventListener(
      "click",
      handleClick,
      true
    );


    return () => {
      document.removeEventListener(
        "click",
        handleClick,
        true
      );
    };

  }, []);


  return null;
}

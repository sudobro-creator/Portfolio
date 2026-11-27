import type {
  Metadata,
} from "next";

import localFont from "next/font/local";

import "./globals.css";

import Header from "@/components/Header";

import PageTranslator from "@/components/PageTranslator";

import NavigationSound from "@/components/sound/NavigationSound";

import Preloader from "@/components/Preloader";


import {
  LanguageProvider,
} from "@/i18n/LanguageProvider";

import {
  LANGUAGE_STORAGE_KEY,
} from "@/i18n/types";


const satoshi =
  localFont({
    src: [
      {
        path: "../fonts/Satoshi-Regular.woff2",
        weight: "400",
        style: "normal",
      },
      {
        path: "../fonts/Satoshi-Medium.woff2",
        weight: "500",
        style: "normal",
      },
      {
        path: "../fonts/Satoshi-Bold.woff2",
        weight: "700",
        style: "normal",
      },
    ],
    variable: "--font-satoshi",
    display: "swap",
  });


// Changa One ships a single heavy weight. It is registered as 700
// so bold headings use the real face instead of a synthesised bold.
const changaOne =
  localFont({
    src: "../fonts/ChangaOne-Regular.woff2",
    weight: "700",
    style: "normal",
    variable: "--font-changa-one",
    display: "swap",
  });


export const metadata:
  Metadata = {
    title:
      "Gizkidesigns",

    description:
      "Product Designer and Framer Developer",
  };


export default function RootLayout({
  children,
}: Readonly<{
  children:
    React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${satoshi.variable} ${changaOne.variable}`}
      suppressHydrationWarning
    >

      <head>

        {/*
         * Hide the page until it is translated when the
         * visitor's saved language isn't English, so they
         * don't see a flash of English text.
         */}

        <script
          dangerouslySetInnerHTML={{
            __html: `try{var l=localStorage.getItem(${JSON.stringify(LANGUAGE_STORAGE_KEY)});if(l&&l!=="en"){document.documentElement.classList.add("translation-pending");document.documentElement.lang=l}}catch(e){}`,
          }}
        />


        {/*
         * The preloader only plays when a load starts on the
         * homepage. Decide before paint so other pages never
         * flash it.
         */}

        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add(location.pathname==="/"?"preloader-open":"preloader-skip")`,
          }}
        />

      </head>

      <body>

        <Preloader />


        <LanguageProvider>

          <Header />


          {children}


          <PageTranslator />

          <NavigationSound />

        </LanguageProvider>

      </body>

    </html>
  );
}
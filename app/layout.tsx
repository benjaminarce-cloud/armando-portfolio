import "./globals.css";
import type { Metadata } from "next";
import { Big_Shoulders, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import SiteFooter from "@/components/SiteFooter";
import Grain from "@/components/shell/Grain";
import Nav from "@/components/shell/Nav";
import Loader from "@/components/intro/Loader";
import Scorpions from "@/components/scorpions/Scorpions";
import SmoothScroll from "@/components/shell/SmoothScroll";
import TransitionProvider from "@/components/shell/Transition";
import { INTRO_KEY } from "@/lib/intro";

/**
 * Runs before first paint. If the opener has already played this visit, mark
 * the document so CSS hides the loader before it can flash. Storage can throw
 * in private modes; then the opener simply plays.
 */
const INTRO_GATE = `try{if(sessionStorage.getItem(${JSON.stringify(INTRO_KEY)}))document.documentElement.dataset.intro="seen"}catch(e){}`;

/**
 * Big Shoulders is one variable family now, with an optical-size axis; at the
 * top of that axis it is the condensed Display cut the design was drawn in.
 * The opsz axis is loaded so .label can pin it there.
 */
const shoulders = Big_Shoulders({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-shoulders",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mando — Armando Aguilar",
  description: "Armando Aguilar. Videographer, editor, photographer. San Diego.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${shoulders.variable} ${instrument.variable} ${plex.variable}`}
      // The intro gate writes data-intro before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
      </head>
      <body>
        <SmoothScroll>
          <Loader />
          <TransitionProvider>
            <Nav />
            <main>{children}</main>
            <SiteFooter scorpion={<Scorpions mode="wander" count={1} scale={[64, 64]} seed={3} />} />
          </TransitionProvider>
        </SmoothScroll>
        <Grain />
        <Analytics />
      </body>
    </html>
  );
}

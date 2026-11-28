import "./globals.css";
import type { Metadata } from "next";
import { Big_Shoulders, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import SiteFooter from "@/components/SiteFooter";
import Grain from "@/components/shell/Grain";
import Nav from "@/components/shell/Nav";
import SmoothScroll from "@/components/shell/SmoothScroll";
import TransitionProvider from "@/components/shell/Transition";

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
    >
      <body>
        <SmoothScroll>
          <TransitionProvider>
            <Nav />
            <main>{children}</main>
            <SiteFooter />
          </TransitionProvider>
        </SmoothScroll>
        <Grain />
        <Analytics />
      </body>
    </html>
  );
}

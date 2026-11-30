import "./globals.css";
import type { Metadata } from "next";
import { Fragment_Mono, Host_Grotesk, League_Gothic } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import SiteFooter from "@/components/SiteFooter";
import Loader from "@/components/intro/Loader";
import Nav from "@/components/shell/Nav";
import SmoothScroll from "@/components/shell/SmoothScroll";
import TransitionProvider from "@/components/shell/Transition";
import { journal } from "@/lib/bts";
import { clients, clientCount } from "@/lib/clients";
import { boardImages } from "@/lib/mosaic";

/**
 * The display face is Humane — the client's choice, from This Was Major — once
 * its web licence is bought (Pangram Pangram). Until then League Gothic at its
 * narrowest width stands in: the same tall, condensed capitals, and free.
 *
 * To switch, add the licensed files under app/fonts/ and replace this block:
 *
 *   import localFont from "next/font/local";
 *   const display = localFont({
 *     src: [{ path: "./fonts/Humane-Bold.woff2", weight: "700" }],
 *     variable: "--font-display-face",
 *     display: "swap",
 *   });
 *
 * and drop the `font-variation-settings` on .display in globals.css.
 */
const display = League_Gothic({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display-face",
  display: "swap",
});

const sans = Host_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans-face",
  display: "swap",
});

const mono = Fragment_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mono-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mando — Armando Aguilar",
  description: "Armando Aguilar. Videographer, editor, photographer. San Diego.",
};

const counts = {
  work: clients.reduce((n, c) => n + clientCount(c.id), 0),
  bts: journal.reduce((n, c) => n + c.items.length, 0),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>
        <SmoothScroll>
          <Loader images={boardImages()} />
          <TransitionProvider>
            <Nav counts={counts} />
            <main>{children}</main>
            <SiteFooter />
          </TransitionProvider>
        </SmoothScroll>
        <Analytics />
      </body>
    </html>
  );
}

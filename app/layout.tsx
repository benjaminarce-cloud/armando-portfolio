import "./globals.css";
import type { Metadata } from "next";
import { Bowlby_One, Saira } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Nav from "@/components/shell/Nav";
import SmoothScroll from "@/components/shell/SmoothScroll";
import TransitionProvider from "@/components/shell/Transition";
import { THEME_GATE } from "@/lib/minimal";

/**
 * One face for everything: Saira, the closest free match to the type Armando
 * sent (squared letters, rounded corners, a little wide). It is variable in
 * weight and width, so MANDO and the names of the work are set bold and wide
 * from the same file the small text uses.
 */
const saira = Saira({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-saira-face",
  display: "swap",
});

/** MANDO alone is set in Bowlby One: heavy, compact capitals, Armando's pick. */
const mark = Bowlby_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mark-face",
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
      className={`${saira.variable} ${mark.variable}`}
      // The theme gate writes data-theme before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_GATE }} />
      </head>
      <body>
        <SmoothScroll>
          <TransitionProvider>
            <Nav />
            <main>{children}</main>
          </TransitionProvider>
        </SmoothScroll>
        <Analytics />
      </body>
    </html>
  );
}

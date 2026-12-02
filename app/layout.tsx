import type { Metadata, Viewport } from "next";
import { Manrope, Noto_Sans_Thai, Unbounded } from "next/font/google";
import "./globals.css";

// Same families as witsanupong-kolakul.com: Unbounded for display, Manrope for text, Noto Sans Thai for Thai glyphs.
const display = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["500", "700", "800"] });
const text = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const thai = Noto_Sans_Thai({ variable: "--font-thai", subsets: ["thai"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Intern Rank — CEDT",
  description: "Rank CEDT internship openings against your resume and your interests.",
};

// The top bar is dark in both themes, like the portfolio's.
export const viewport: Viewport = { themeColor: "#02040a" };

// Runs before paint: saved choice, else the system setting, else dark.
const THEME_INIT = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${text.variable} ${thai.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = IBM_Plex_Sans_Thai({ variable: "--font-sans", subsets: ["thai", "latin"], weight: ["300", "400", "500", "600"] });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400" });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Intern Rank — CEDT",
  description: "Rank CEDT internship openings against your resume.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

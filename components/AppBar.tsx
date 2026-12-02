import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "./ThemeToggle";

/** Fixed top bar. Dark in both themes, as on the portfolio. */
export function AppBar({ children }: { children?: ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-[#02040a]/97 px-5 py-3 text-[#eef2ff] sm:px-10">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 font-display text-[0.9375rem] font-bold tracking-wide">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
          <circle cx="14" cy="14" r="10.5" stroke="#b8c2da" strokeWidth="1.5" opacity=".7" />
          <circle cx="22.2" cy="8.2" r="3.2" fill="#fb923c" />
        </svg>
        Intern Rank
      </Link>
      <div className="flex items-center gap-2 text-sm sm:gap-3">
        {children}
        <ThemeToggle />
      </div>
    </header>
  );
}

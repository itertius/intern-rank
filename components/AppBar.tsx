import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

/** Fixed top bar. Dark in both themes, as on the portfolio. */
export function AppBar({ children }: { children?: ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-[#02040a]/97 px-5 py-3 text-[#eef2ff] sm:px-10">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 font-display text-[0.9375rem] font-bold tracking-wide">
        <Logo size={32} />
        Intern Rank
      </Link>
      <div className="flex items-center gap-2 text-sm sm:gap-3">
        {children}
        <ThemeToggle />
      </div>
    </header>
  );
}

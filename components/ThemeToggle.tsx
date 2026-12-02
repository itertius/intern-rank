"use client";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "./Icons";

type Theme = "dark" | "light";

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Round 44px switch, same gesture as the portfolio's. The choice is remembered in this browser. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem("theme", next); } catch { /* private mode: still switches for this visit */ }
      }}
      aria-label={`Switch to ${next} theme`}
      className="inline-grid size-11 place-items-center rounded-full border border-white/15 text-[#b8c2da] transition-colors hover:border-white/40 hover:text-[#eef2ff]"
    >
      {theme === "dark" ? <Sun width={18} height={18} /> : <Moon width={18} height={18} />}
    </button>
  );
}

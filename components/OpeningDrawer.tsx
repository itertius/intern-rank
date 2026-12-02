"use client";
import { useEffect } from "react";
import type { Opening, RankedOpening } from "@/lib/types";
import { pay } from "./OpeningCard";
import { Stars } from "./Stars";

export function OpeningDrawer({ o, onClose }: { o: (Opening & Partial<RankedOpening>) | null; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  if (!o) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={o.title}>
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <aside className="relative w-full max-w-xl h-full overflow-y-auto bg-paper border-l border-line p-6 sm:p-8 rise">
        <button onClick={onClose} className="absolute top-4 right-4 font-mono text-xs uppercase tracking-widest text-mute hover:text-ink">Close ✕</button>
        <p className="text-sm text-mute">{o.company.nameEn} {o.company.nameTh && `· ${o.company.nameTh}`}</p>
        <h2 className="font-serif text-4xl leading-tight mt-1">{o.title}</h2>
        <p className="font-mono text-xs text-mute mt-3">{pay(o)} · {o.workingCondition ?? "—"} · {o.office ?? "—"}</p>
        {o.rating && (
          <section className="mt-6">
            <h3 className="font-mono text-xs uppercase tracking-widest text-mute">Past interns say</h3>
            <div className="mt-2"><Stars stars={o.rating.stars} count={o.rating.count} size="text-lg" /></div>
            <ul className="mt-2 space-y-1.5 list-disc pl-5">{o.rating.highlights.map((h, i) => <li key={i}>{h}</li>)}</ul>
            <p className="mt-2 font-mono text-[10px] text-mute">Source: CEDT Internship Review 2026 · AI-scored 1–5</p>
          </section>
        )}
        {o.reasons && o.reasons.length > 0 && (
          <section className="mt-6">
            <h3 className="font-mono text-xs uppercase tracking-widest text-moss">Why it fits</h3>
            <ul className="mt-2 space-y-1.5 list-disc pl-5">{o.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </section>
        )}
        {o.gaps && o.gaps.length > 0 && (
          <section className="mt-5">
            <h3 className="font-mono text-xs uppercase tracking-widest text-signal">Gaps</h3>
            <ul className="mt-2 space-y-1.5 list-disc pl-5">{o.gaps.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </section>
        )}
        <section className="mt-6">
          <h3 className="font-mono text-xs uppercase tracking-widest text-mute">Description</h3>
          <p className="mt-2 whitespace-pre-line leading-relaxed">{o.description || "—"}</p>
        </section>
        {o.requirements && (
          <section className="mt-6">
            <h3 className="font-mono text-xs uppercase tracking-widest text-mute">Requirements</h3>
            <p className="mt-2 whitespace-pre-line leading-relaxed">{o.requirements}</p>
          </section>
        )}
        <a href={o.portalUrl} target="_blank" rel="noreferrer" className="mt-8 inline-block rounded-lg bg-ink text-paper px-5 py-3 font-medium hover:bg-signal transition-colors">
          Open in portal ↗
        </a>
      </aside>
    </div>
  );
}

"use client";
import { useState } from "react";
import { WEIGHTS } from "@/lib/interests";

type Props = {
  tags: string[]; // portal tags, most common first
  draftTags: string[];
  note: string;
  weight: number;
  hasScores: boolean;
  dirty: boolean;
  busy: boolean;
  error: string | null;
  left: number | null;
  onTags: (t: string[]) => void;
  onNote: (n: string) => void;
  onWeight: (w: number) => void;
  onApply: () => void;
};

const SHOWN = 20;

export function Interests({ tags, draftTags, note, weight, hasScores, dirty, busy, error, left, onTags, onNote, onWeight, onApply }: Props) {
  const [all, setAll] = useState(false);
  const toggle = (t: string) => onTags(draftTags.includes(t) ? draftTags.filter((x) => x !== t) : draftTags.length < 12 ? [...draftTags, t] : draftTags);
  const visible = all ? tags : [...new Set([...tags.slice(0, SHOWN), ...draftTags])];
  const empty = draftTags.length === 0 && !note.trim();
  const capped = left !== null && left <= 0;

  return (
    <section aria-labelledby="int-h" className="mt-10 rounded-2xl border border-line bg-card p-5">
      <h2 id="int-h" className="font-display text-xl font-bold sm:text-2xl">What you want to do</h2>
      <p className="mt-1 max-w-xl text-sm text-mute">Resume fit says what you can do. This says what you&apos;d enjoy. Pick up to 12 tags and add a line in your own words. Openings are then ranked by both.</p>

      <fieldset className="mt-4">
        <legend className="text-sm font-medium">Tags</legend>
        <ul className="mt-2 flex flex-wrap gap-2">
          {visible.map((t) => {
            const on = draftTags.includes(t);
            return (
              <li key={t}>
                <button
                  type="button" aria-pressed={on} onClick={() => toggle(t)}
                  className={`min-h-11 rounded-full border px-3.5 text-sm transition-colors ${on ? "border-signal-ink bg-signal-soft text-ink" : "border-line hover:border-ink"}`}
                >
                  {t}
                </button>
              </li>
            );
          })}
        </ul>
        {tags.length > SHOWN && (
          <button type="button" onClick={() => setAll(!all)} className="mt-2 min-h-11 text-sm font-medium underline underline-offset-2">
            {all ? "Show fewer tags" : `Show all ${tags.length} tags`}
          </button>
        )}
      </fieldset>

      <div className="mt-4">
        <label htmlFor="int-note" className="text-sm font-medium">In your own words</label>
        <textarea
          id="int-note" value={note} maxLength={300} rows={3} onChange={(e) => onNote(e.target.value)}
          placeholder="e.g. I want robotics or embedded work. Not banking, not testing."
          className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm"
        />
        <p className="mt-1 text-xs text-mute">Say what to avoid too. {note.length} of 300.</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button" onClick={onApply} disabled={busy || capped || (!dirty && hasScores) || (empty && !hasScores)}
          className="inline-flex min-h-11 items-center rounded-full bg-cta px-5 text-sm font-bold text-cta-text transition-colors hover:brightness-110 disabled:opacity-40 disabled:hover:bg-cta"
        >
          {busy ? "Scoring 144 openings…" : empty && hasScores ? "Clear my interests" : hasScores && !dirty ? "Interests applied" : "Rank by my interests"}
        </button>
        {left !== null && <span className="text-xs text-mute">{capped ? "No interest rankings left today. Come back tomorrow." : `${left} left today`}</span>}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-signal-ink">{error}</p>}

      {hasScores && (
        <div className="mt-5 border-t border-line pt-4"><fieldset>
          <legend className="text-sm font-medium">How much should this count?</legend>
          <div className="mt-1 flex flex-wrap gap-x-5">
            {WEIGHTS.map((w) => (
              <label key={w.value} className="flex min-h-11 items-center gap-2 text-sm">
                <input type="radio" name="int-weight" checked={weight === w.value} onChange={() => onWeight(w.value)} />
                {w.label}
              </label>
            ))}
          </div>
          <p className="text-xs text-mute">Sort by &ldquo;Best match&rdquo; to use this. Interest scores are AI estimates from each opening&apos;s title, tags and description.</p>
        </fieldset></div>
      )}
    </section>
  );
}

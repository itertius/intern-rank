"use client";
import type { Item, NoteBody } from "@/lib/types";
import { oddsFor, TIER_LABEL } from "@/lib/odds";
import { pay, seats } from "@/lib/format";
import { Close, External } from "./Icons";
import { Modal } from "./Modal";
import { PickButton } from "./PickButton";
import { Stars } from "./Stars";

type Props = {
  o: Item | null;
  pickIndex: number;
  full: boolean;
  onClose: () => void;
  onAdd: () => void;
  onRemove: () => void;
  onSwap: () => void;
  interest?: { score: number; reason: string };
  notes: { hasProfile: boolean; note: NoteBody | null; busy: boolean; error: string | null; left: number | null; onWrite: () => void };
};

const label = "text-sm font-medium text-mute";

export function OpeningDrawer({ o, pickIndex, full, onClose, onAdd, onRemove, onSwap, interest, notes }: Props) {
  const odds = o ? oddsFor(o) : null;
  return (
    <Modal open={!!o} onClose={onClose} label={o?.title ?? "Opening details"} variant="drawer">
      {o && (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div className="min-w-0">
              <p className="text-sm text-mute">{o.company.nameEn}{o.company.nameTh && ` · ${o.company.nameTh}`}</p>
              <h2 className="mt-1 font-display text-xl font-bold leading-snug sm:text-2xl">{o.title}</h2>
              <p className="mt-2 text-sm text-mute">{pay(o)} · {o.workingCondition ?? "Mode not listed"} · {o.office ?? "Location not listed"} · {seats(o)}</p>
            </div>
            <button autoFocus onClick={onClose} aria-label="Close details" className="grid size-11 shrink-0 place-items-center rounded-full text-mute hover:bg-line/60 hover:text-ink">
              <Close width={20} height={20} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {typeof o.score === "number" && (
              <section>
                <h3 className={label}>{o.aiReviewed ? "Fit for your resume" : "Fit for your resume (rough estimate, not reviewed by AI)"}</h3>
                <p className="mt-1 font-display text-4xl font-bold tnum">{o.score}<span className="ml-1 text-base text-mute">/ 100</span></p>
              </section>
            )}
            {interest && (
              <section className="mt-5">
                <h3 className={label}>Match with your interests (AI estimate)</h3>
                <p className="mt-1 font-display text-3xl font-bold tnum">{interest.score}<span className="ml-1 text-base text-mute">/ 100</span></p>
                <p className="text-sm">{interest.reason}</p>
              </section>
            )}
            {odds && (
              <section className="mt-5">
                <h3 className={label}>Your odds (estimate)</h3>
                <p className={`mt-1 font-medium ${odds.tier === "reach" ? "text-signal-ink" : ""}`}>{TIER_LABEL[odds.tier]}</p>
                <p className="text-sm">{odds.why}</p>
                <p className="mt-1 text-xs text-mute">A rough guide from drafts per seat and your AI fit score. It is not a prediction of who gets accepted.</p>
              </section>
            )}
            {o.reasons && o.reasons.length > 0 && (
              <section className="mt-5">
                <h3 className="text-sm font-medium text-violet">Why it fits</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">{o.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
              </section>
            )}
            {o.gaps && o.gaps.length > 0 && (
              <section className="mt-5">
                <h3 className="text-sm font-medium text-signal-ink">What you&apos;d be missing</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">{o.gaps.map((r, i) => <li key={i}>{r}</li>)}</ul>
              </section>
            )}
            {notes.hasProfile && pickIndex >= 0 && (
              <section className="mt-5">
                <h3 className={label}>Tailor notes</h3>
                {notes.note ? (
                  <div className="mt-2 space-y-4">
                    <div><p className="text-sm font-medium text-violet">Lead with</p><ul className="mt-1 list-disc space-y-1.5 pl-5">{notes.note.highlight.map((h, i) => <li key={i}>{h}</li>)}</ul></div>
                    {notes.note.strengthen.length > 0 && <div><p className="text-sm font-medium text-signal-ink">Strengthen</p><ul className="mt-1 list-disc space-y-1.5 pl-5">{notes.note.strengthen.map((h, i) => <li key={i}>{h}</li>)}</ul></div>}
                    <div><p className="text-sm font-medium text-mute">Opening line for your cover note</p><p className="mt-1 max-w-prose">{notes.note.talkingPoint}</p></div>
                    <p className="text-xs text-mute">Written by AI from your resume summary. Check it against your real experience before using it.</p>
                  </div>
                ) : (
                  <div className="mt-2">
                    <button onClick={notes.onWrite} disabled={notes.busy} className="inline-flex min-h-11 items-center rounded-full border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-ink">
                      {notes.busy ? "Writing…" : "Write tailor notes for this pick"}
                    </button>
                    {notes.left !== null && <p className="mt-1 text-xs text-mute">{notes.left} left today.</p>}
                  </div>
                )}
                {notes.error && <p role="alert" className="mt-2 text-sm text-signal-ink">{notes.error}</p>}
              </section>
            )}
            {o.rating && (
              <section className="mt-5">
                <h3 className={label}>What past interns say</h3>
                <div className="mt-2"><Stars stars={o.rating.stars} count={o.rating.count} large /></div>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">{o.rating.highlights.map((h, i) => <li key={i}>{h}</li>)}</ul>
                <p className="mt-2 text-xs text-mute">From CEDT Internship Review 2026. Scored 1–5 by AI from {o.rating.count} {o.rating.count === 1 ? "review" : "reviews"}, so treat it as a rough signal.</p>
              </section>
            )}
            <section className="mt-6">
              <h3 className={label}>Description</h3>
              <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed">{o.description || "No description provided."}</p>
            </section>
            {o.requirements && (
              <section className="mt-6">
                <h3 className={label}>Requirements</h3>
                <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed">{o.requirements}</p>
              </section>
            )}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-line bg-card px-6 py-4">
            <PickButton item={o} pickIndex={pickIndex} full={full} onAdd={onAdd} onRemove={onRemove} onSwap={onSwap} />
            <a href={o.portalUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium hover:border-ink">
              Open in portal <External /><span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </>
      )}
    </Modal>
  );
}

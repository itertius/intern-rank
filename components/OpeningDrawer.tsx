"use client";
import type { Item } from "@/lib/types";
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
};

const label = "text-sm font-medium text-mute";

export function OpeningDrawer({ o, pickIndex, full, onClose, onAdd, onRemove, onSwap }: Props) {
  return (
    <Modal open={!!o} onClose={onClose} label={o?.title ?? "Opening details"} variant="drawer">
      {o && (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div className="min-w-0">
              <p className="text-sm text-mute">{o.company.nameEn}{o.company.nameTh && ` · ${o.company.nameTh}`}</p>
              <h2 className="mt-1 font-serif text-3xl leading-tight">{o.title}</h2>
              <p className="mt-2 text-sm text-mute">{pay(o)} · {o.workingCondition ?? "Mode not listed"} · {o.office ?? "Location not listed"} · {seats(o)}</p>
            </div>
            <button autoFocus onClick={onClose} aria-label="Close details" className="grid size-11 shrink-0 place-items-center rounded-lg text-mute hover:bg-line/60 hover:text-ink">
              <Close width={20} height={20} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {typeof o.score === "number" && (
              <section>
                <h3 className={label}>{o.aiReviewed ? "Fit for your resume" : "Fit for your resume (rough estimate, not reviewed by AI)"}</h3>
                <p className="mt-1 font-serif text-5xl tnum">{o.score}<span className="ml-1 text-base text-mute">/ 100</span></p>
              </section>
            )}
            {o.reasons && o.reasons.length > 0 && (
              <section className="mt-5">
                <h3 className="text-sm font-medium text-moss">Why it fits</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">{o.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
              </section>
            )}
            {o.gaps && o.gaps.length > 0 && (
              <section className="mt-5">
                <h3 className="text-sm font-medium text-signal-ink">What you&apos;d be missing</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">{o.gaps.map((r, i) => <li key={i}>{r}</li>)}</ul>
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

          <div className="flex flex-wrap gap-3 border-t border-line bg-paper px-6 py-4">
            <PickButton item={o} pickIndex={pickIndex} full={full} onAdd={onAdd} onRemove={onRemove} onSwap={onSwap} />
            <a href={o.portalUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-medium hover:border-ink">
              Open in portal <External /><span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </>
      )}
    </Modal>
  );
}

"use client";
import type { Item, NoteBody } from "@/lib/types";
import { oddsFor, TIER_LABEL } from "@/lib/odds";
import { isCrowded, pay, seats } from "@/lib/format";
import { Close } from "./Icons";
import { Modal } from "./Modal";
import { Stars } from "./Stars";

export function Compare({ open, picks, tailor, onClose }: { open: boolean; picks: Item[]; tailor: Record<number, NoteBody>; onClose: () => void }) {
  const crowded = picks.filter(isCrowded).length;
  const unreviewed = picks.filter((o) => typeof o.score === "number" && !o.aiReviewed).length;
  const noResume = picks.every((o) => typeof o.score !== "number");
  const notes: string[] = [];
  if (crowded >= 2) notes.push(`${crowded} of your ${picks.length} picks already have 3 or more drafts per seat.`);
  if (unreviewed) notes.push(`${unreviewed} of your picks were not reviewed by AI, so their fit score is only an estimate.`);
  if (noResume) notes.push("Upload your resume to see a fit score and reasons for each pick.");

  const th = "sticky left-0 z-10 w-32 bg-card px-3 py-3 text-left align-top text-sm font-medium text-mute";
  const td = "min-w-52 border-l border-line px-3 py-3 align-top text-sm";

  return (
    <Modal open={open} onClose={onClose} label="Compare your picks" variant="wide">
      <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 className="font-display text-xl font-bold sm:text-2xl">Compare your picks</h2>
        <button autoFocus onClick={onClose} aria-label="Close comparison" className="grid size-11 place-items-center rounded-full text-mute hover:bg-line/60 hover:text-ink"><Close width={20} height={20} /></button>
      </div>
      {notes.length > 0 && (
        <ul className="space-y-1 border-b border-line bg-signal-soft px-6 py-3 text-sm">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      )}
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-collapse">
          <caption className="sr-only">Your picks side by side, in rank order</caption>
          <thead>
            <tr className="border-b border-line">
              <td className="sticky left-0 z-10 bg-card" />
              {picks.map((o, i) => (
                <th key={o.openingId} scope="col" className="min-w-52 border-l border-line px-3 py-3 text-left align-top">
                  <span className="text-sm text-mute tnum">Pick {i + 1}</span>
                  <span className="block text-xs font-normal text-mute">{o.company.nameEn || o.company.nameTh}</span>
                  <span className="block text-sm font-medium leading-snug">{o.title}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <tr><th scope="row" className={th}>Fit for your resume</th>{picks.map((o) => <td key={o.openingId} className={td}>{typeof o.score === "number" ? <span className="tnum"><span className="font-display text-2xl font-bold">{o.score}</span> <span className="text-xs text-mute">{o.aiReviewed ? "AI fit" : "estimate"}</span></span> : <span className="text-mute">No resume yet</span>}</td>)}</tr>
            <tr><th scope="row" className={th}>Why it fits</th>{picks.map((o) => <td key={o.openingId} className={td}>{o.reasons?.length ? <ul className="list-disc space-y-1 pl-4">{o.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul> : <span className="text-mute">Not available</span>}</td>)}</tr>
            <tr><th scope="row" className={th}>What you&apos;d be missing</th>{picks.map((o) => <td key={o.openingId} className={td}>{o.gaps?.length ? <ul className="list-disc space-y-1 pl-4">{o.gaps.map((r, i) => <li key={i}>{r}</li>)}</ul> : <span className="text-mute">Not available</span>}</td>)}</tr>
            <tr><th scope="row" className={th}>Your odds (estimate)</th>{picks.map((o) => { const x = oddsFor(o); return <td key={o.openingId} className={td}>{x ? <><span className={x.tier === "reach" ? "font-medium text-signal-ink" : "font-medium"}>{TIER_LABEL[x.tier]}</span><span className="mt-1 block text-xs text-mute">{x.why}</span></> : <span className="text-mute">Not scored</span>}</td>; })}</tr>
            <tr><th scope="row" className={th}>Past interns</th>{picks.map((o) => <td key={o.openingId} className={td}>{o.rating ? <Stars stars={o.rating.stars} count={o.rating.count} /> : <span className="text-mute">No reviews</span>}</td>)}</tr>
            <tr><th scope="row" className={th}>Tailor notes</th>{picks.map((o) => { const n = tailor[o.openingId]; return <td key={o.openingId} className={td}>{n ? <><ul className="list-disc space-y-1 pl-4">{n.highlight.map((h, i) => <li key={i}>{h}</li>)}</ul><p className="mt-2 text-xs text-mute">Open the opening to see everything.</p></> : <span className="text-mute">Not written yet. Open this opening to write them.</span>}</td>; })}</tr>
            <tr><th scope="row" className={th}>Pay</th>{picks.map((o) => <td key={o.openingId} className={`${td} tnum`}>{pay(o)}</td>)}</tr>
            <tr><th scope="row" className={th}>Work mode</th>{picks.map((o) => <td key={o.openingId} className={td}>{o.workingCondition ?? "Not listed"}</td>)}</tr>
            <tr><th scope="row" className={th}>Competition</th>{picks.map((o) => <td key={o.openingId} className={`${td} tnum ${isCrowded(o) ? "font-medium text-signal-ink" : ""}`}>{seats(o)}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

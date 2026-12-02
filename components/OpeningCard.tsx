import type { Item } from "@/lib/types";
import { isCrowded, pay, seats } from "@/lib/format";
import { oddsFor, TIER_LABEL } from "@/lib/odds";
import { PickButton } from "./PickButton";
import { ScoreBadge } from "./ScoreBadge";
import { Stars } from "./Stars";

type Props = {
  o: Item;
  rank?: number;
  interest?: { score: number; reason: string };
  pickIndex: number;
  full: boolean;
  onOpen: () => void;
  onAdd: () => void;
  onRemove: () => void;
  onSwap: () => void;
};

export function OpeningCard({ o, rank, interest, pickIndex, full, onOpen, onAdd, onRemove, onSwap }: Props) {
  const scored = typeof o.score === "number";
  const odds = oddsFor(o);
  return (
    <article
      className={`relative rounded-xl border bg-card p-5 transition-colors hover:border-ink ${pickIndex >= 0 ? "border-ink" : "border-line"}`}
    >
      <div className="flex gap-4">
        {rank && <div className="w-8 shrink-0 pt-1 text-sm text-mute tnum" aria-label={`Rank ${rank}`}>{rank}</div>}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-mute">{o.company.nameEn || o.company.nameTh}</p>
          {o.rating && <div className="mt-0.5"><Stars stars={o.rating.stars} count={o.rating.count} /></div>}
          <h3 className="mt-1 font-display text-base font-semibold leading-snug">
            <button
              onClick={onOpen}
              className="text-left after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-signal"
            >
              {o.title}
            </button>
          </h3>
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Tags">
            {o.tags.slice(0, 5).map((t) => (
              <li key={t} className="rounded-full border border-line px-2 py-0.5 text-xs text-mute">{t}</li>
            ))}
          </ul>
          {o.reasons && o.reasons.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {o.reasons.slice(0, 2).map((r, i) => (<li key={i} className="flex gap-2"><span className="text-violet" aria-hidden>+</span><span>{r}</span></li>))}
            </ul>
          )}
          {interest && (
            <p className="mt-3 text-sm"><span className="font-medium tnum">Interest match {interest.score}</span> <span className="text-mute">{interest.reason}</span></p>
          )}
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
            {odds && <span className={odds.tier === "reach" ? "font-medium text-signal-ink" : "font-medium text-ink"}>{TIER_LABEL[odds.tier]} <span className="font-normal text-mute">(estimate)</span></span>}
            <span>{pay(o)}</span>
            {o.workingCondition && <span>{o.workingCondition}</span>}
            <span className={isCrowded(o) ? "font-medium text-signal-ink" : ""}>{seats(o)}</span>
            {!o.isAcceptingApplication && <span className="font-medium text-signal-ink">Closed</span>}
          </p>
        </div>
        {scored && <ScoreBadge score={o.score!} aiReviewed={!!o.aiReviewed} />}
      </div>
      <div className="relative z-10 mt-4">
        <PickButton item={o} pickIndex={pickIndex} full={full} onAdd={onAdd} onRemove={onRemove} onSwap={onSwap} />
      </div>
    </article>
  );
}

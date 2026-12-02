import type { RankedOpening, Opening } from "@/lib/types";
import { ScoreBadge } from "./ScoreBadge";
import { Stars } from "./Stars";

type Item = Opening & Partial<RankedOpening>;

export function pay(o: Opening) {
  return o.pay ? `${o.pay.toLocaleString()} ${o.payUnit ?? ""}`.trim() : "No pay listed";
}

export function OpeningCard({ o, rank, onOpen }: { o: Item; rank?: number; onOpen: () => void }) {
  const hasScore = typeof o.score === "number";
  const competition = o.quota ? o.draftCount / o.quota : 0;
  return (
    <button
      onClick={onOpen}
      className="group w-full text-left bg-card border border-line rounded-xl p-5 hover:border-ink transition-colors rise"
    >
      <div className="flex gap-4">
        {rank && <div className="font-mono text-xs text-mute pt-1 w-6 shrink-0">{String(rank).padStart(2, "0")}</div>}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-mute truncate">{o.company.nameEn || o.company.nameTh}</p>
          {o.rating && <div className="mt-0.5"><Stars stars={o.rating.stars} count={o.rating.count} /></div>}
          <h3 className="text-lg font-medium leading-snug mt-0.5">{o.title}</h3>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {o.tags.slice(0, 5).map((t) => (
              <span key={t} className="text-xs px-2 py-0.5 rounded-full border border-line text-mute">{t}</span>
            ))}
          </div>
          {o.reasons && o.reasons.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {o.reasons.slice(0, 2).map((r, i) => (
                <li key={i} className="flex gap-2"><span className="text-moss" aria-hidden>+</span>{r}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 font-mono text-xs text-mute">
            <span>{pay(o)}</span>
            {o.workingCondition && <span>{o.workingCondition}</span>}
            <span className={competition >= 3 ? "text-signal" : ""}>{o.draftCount} drafts / {o.quota} seat{o.quota === 1 ? "" : "s"}</span>
            {!o.isAcceptingApplication && <span className="text-signal">Closed</span>}
          </div>
        </div>
        {hasScore && <ScoreBadge score={o.score!} aiReviewed={!!o.aiReviewed} />}
      </div>
    </button>
  );
}

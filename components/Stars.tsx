import { Star } from "./Icons";

export function Stars({ stars, count, large }: { stars: number; count: number; large?: boolean }) {
  const full = Math.round(stars);
  const size = large ? 18 : 14;
  return (
    <span className={`inline-flex items-center gap-1.5 ${large ? "text-base" : "text-sm"}`}>
      <span className="inline-flex" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} width={size} height={size} filled className={i <= full ? "text-signal" : "text-star-off"} />
        ))}
      </span>
      <span className="tnum text-mute text-xs">{stars.toFixed(1)} · {count} {count === 1 ? "review" : "reviews"}</span>
      <span className="sr-only">{stars.toFixed(1)} out of 5 stars from {count} past-intern {count === 1 ? "review" : "reviews"}, AI-scored</span>
    </span>
  );
}

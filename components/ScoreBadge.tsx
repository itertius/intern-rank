export function ScoreBadge({ score, aiReviewed }: { score: number; aiReviewed: boolean }) {
  return (
    <div className="text-right shrink-0">
      <div className={`font-display text-3xl font-bold leading-none tnum ${aiReviewed ? "text-ink" : "text-mute"}`}>{score}</div>
      <div className="text-xs text-mute mt-1">{aiReviewed ? "AI fit" : "estimate"}</div>
    </div>
  );
}

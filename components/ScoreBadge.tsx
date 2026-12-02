export function ScoreBadge({ score, aiReviewed }: { score: number; aiReviewed: boolean }) {
  return (
    <div className="text-right shrink-0" title={aiReviewed ? "Reviewed by Claude" : "Local estimate only"}>
      <div className={`font-serif text-5xl leading-none tabular-nums ${aiReviewed ? "text-ink" : "text-mute"}`}>{score}</div>
      <div className="font-mono text-[10px] uppercase tracking-widest text-mute mt-1">{aiReviewed ? "fit" : "est."}</div>
    </div>
  );
}

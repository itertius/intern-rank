export function Stars({ stars, count, size = "text-sm" }: { stars: number; count: number; size?: string }) {
  const full = Math.round(stars);
  return (
    <span className={`inline-flex items-center gap-1.5 ${size}`} title={`${stars.toFixed(1)} / 5 from ${count} student review${count === 1 ? "" : "s"}`}>
      <span aria-hidden className="tracking-tight text-signal">
        {"★".repeat(full)}<span className="text-line">{"★".repeat(5 - full)}</span>
      </span>
      <span className="font-mono text-xs text-mute">{stars.toFixed(1)} · {count}</span>
      <span className="sr-only">{stars.toFixed(1)} out of 5 stars from {count} reviews</span>
    </span>
  );
}

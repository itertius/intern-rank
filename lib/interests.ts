import type { InterestScores, Item } from "./types";

export const WEIGHTS = [
  { value: 0, label: "Resume only" },
  { value: 0.4, label: "Balanced" },
  { value: 0.7, label: "Interests first" },
] as const;

/** Resume fit and interest match mixed by the student's weight. Falls back to whichever exists. */
export function blended(o: Item, scores: InterestScores, weight: number): number {
  const i = scores[o.openingId]?.score;
  const r = o.score;
  if (i == null) return r ?? 0;
  if (r == null) return i;
  return Math.round((1 - weight) * r + weight * i);
}

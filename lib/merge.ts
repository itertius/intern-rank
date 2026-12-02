import type { Opening, RankedOpening } from "./types";

export type AiEntry = { score: number; reasons: string[]; gaps: string[] };

export function merge(openings: Opening[], local: Map<number, number>, ai: Map<number, AiEntry>): RankedOpening[] {
  return openings
    .map((o): RankedOpening => {
      const a = ai.get(o.openingId);
      return a
        ? { ...o, score: Math.round(a.score), aiReviewed: true, reasons: a.reasons, gaps: a.gaps }
        : // un-reviewed: capped below AI-reviewed range so ordering stays meaningful
          { ...o, score: Math.min(Math.round((local.get(o.openingId) || 0) * 0.5), 49), aiReviewed: false, reasons: [], gaps: [] };
    })
    .sort((a, b) => Number(b.aiReviewed) - Number(a.aiReviewed) || b.score - a.score);
}

import { competition } from "./format";
import type { Item } from "./types";

export type Tier = "safer" | "match" | "reach";
export const TIER_LABEL: Record<Tier, string> = { safer: "Safer pick", match: "Good match", reach: "Reach" };

export type Odds = { tier: Tier; why: string };

const per = (n: number) => (Math.round(n * 10) / 10).toString();

/**
 * A heuristic, not an acceptance prediction. Uses two things we actually have:
 * drafts per seat (how many students already put this opening in their list) and the AI fit score.
 * Only openings the AI reviewed get a tier, and only if they are still open.
 */
export function oddsFor(o: Item): Odds | null {
  if (!o.aiReviewed || typeof o.score !== "number" || !o.isAcceptingApplication) return null;
  const d = competition(o);
  const fit = o.score;
  if (d >= 3) return { tier: "reach", why: `Very crowded: ${per(d)} drafts per seat.` };
  if (fit < 50) return { tier: "reach", why: `Low fit for your resume (${fit} of 100).` };
  if (d >= 2 && fit < 75) return { tier: "reach", why: `Crowded (${per(d)} drafts per seat) and fit is under 75 (${fit}).` };
  if (d < 1 && fit >= 65) return { tier: "safer", why: `Few drafts (${per(d)} per seat) and a solid fit (${fit}).` };
  return { tier: "match", why: `${per(d)} drafts per seat with fit ${fit}: between safer and reach.` };
}

/** Balance across the student's five. Returns null until at least two picks have a tier. */
export function balance(picks: Item[]): { line: string; warning: string | null } | null {
  const tiers = picks.map(oddsFor).filter((x): x is Odds => !!x).map((x) => x.tier);
  if (tiers.length < 2) return null;
  const n = (t: Tier) => tiers.filter((x) => x === t).length;
  const [safer, match, reach] = [n("safer"), n("match"), n("reach")];
  let warning: string | null = null;
  if (reach >= 3) warning = `${reach} of your ${tiers.length} scored picks are reaches. Consider swapping one for a safer pick.`;
  else if (safer === 0 && tiers.length >= 3) warning = "None of your scored picks is a safer pick. If one of them falls through, you have no fallback.";
  return { line: `${safer} safer · ${match} match · ${reach} reach`, warning };
}

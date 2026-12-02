import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Rating = { stars: number; count: number; highlights: string[] };

// data/ratings.json is private (gitignored). Without it the app runs with no review stars.
function load(): Record<string, Rating> {
  try {
    const raw = readFileSync(join(process.cwd(), "data", "ratings.json"), "utf8");
    return (JSON.parse(raw) as { ratings?: Record<string, Rating> }).ratings ?? {};
  } catch {
    return {};
  }
}

const ratings = load();

export function ratingFor(companyId: number): Rating | null {
  return ratings[String(companyId)] ?? null;
}

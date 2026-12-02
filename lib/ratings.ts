import data from "@/data/ratings.json";

export type Rating = { stars: number; count: number; highlights: string[] };

const ratings = data.ratings as Record<string, Rating>;

export function ratingFor(companyId: number): Rating | null {
  return ratings[String(companyId)] ?? null;
}

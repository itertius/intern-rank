import type { Opening, ResumeProfile } from "./types";

const STOP = new Set("the a an and or of to in for with on at by is are be as we you our your will this that from it their they can have has not but all any more".split(" "));

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9+#.]{2,}/g) || [])
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t.length >= 2 && !STOP.has(t));
}

function tf(tokens: string[]) {
  const m = new Map<string, number>();
  for (const t of tokens) m.set(t, (m.get(t) || 0) + 1);
  return m;
}

/** Local relevance 0-100 for every opening (TF-IDF cosine + skill/tag overlap). */
export function localScores(openings: Opening[], profile: ResumeProfile): Map<number, number> {
  const resumeText = [profile.summary, ...profile.skills, ...profile.skills, ...profile.interests, ...profile.experience].join(" ");
  const docs = openings.map((o) => tokenize(`${o.title} ${o.title} ${o.tags.join(" ")} ${o.tags.join(" ")} ${o.description} ${o.requirements}`));
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) || 0) + 1);
  const N = docs.length;
  const idf = (t: string) => Math.log((N + 1) / ((df.get(t) || 0) + 1)) + 1;

  const rtf = tf(tokenize(resumeText));
  const vec = (m: Map<string, number>) => {
    const v = new Map<string, number>();
    let norm = 0;
    for (const [t, c] of m) {
      const w = (1 + Math.log(c)) * idf(t);
      v.set(t, w);
      norm += w * w;
    }
    return { v, norm: Math.sqrt(norm) || 1 };
  };
  const r = vec(rtf);
  const skillSet = new Set(profile.skills.flatMap((s) => tokenize(s)));

  const raw = openings.map((o, i) => {
    const d = vec(tf(docs[i]));
    let dot = 0;
    for (const [t, w] of d.v) dot += w * (r.v.get(t) || 0);
    const cos = dot / (d.norm * r.norm);
    const tagHits = o.tags.filter((t) => tokenize(t).some((x) => skillSet.has(x))).length;
    let s = cos * 100 + tagHits * 6;
    if (!o.isAcceptingApplication) s *= 0.5;
    return s;
  });
  const max = Math.max(...raw, 1);
  return new Map(openings.map((o, i) => [o.openingId, Math.round((raw[i] / max) * 100)]));
}

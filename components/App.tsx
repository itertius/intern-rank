"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Opening, RankedOpening, RankEvent, ResumeProfile } from "@/lib/types";
import { OpeningCard } from "./OpeningCard";
import { OpeningDrawer } from "./OpeningDrawer";

type Item = Opening & Partial<RankedOpening>;
type Sort = "score" | "pay" | "competition" | "reviews";

export function App() {
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [ranked, setRanked] = useState<RankedOpening[] | null>(null);
  const [profile, setProfile] = useState<ResumeProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<string | null>(null);
  const [selected, setSelected] = useState<Item | null>(null);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [sort, setSort] = useState<Sort>("score");
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/openings").then(async (r) => {
      const j = await r.json();
      if (!r.ok) setError(j.error ?? "Failed to load openings");
      else setOpenings(j.openings);
    }).catch(() => setError("Failed to load openings"));
  }, []);

  const upload = useCallback(async (file: File) => {
    setError(null); setStep("Uploading"); setRanked(null);
    const fd = new FormData(); fd.set("resume", file);
    try {
      const res = await fetch("/api/rank", { method: "POST", body: fd });
      if (!res.ok || !res.body) { setError((await res.json().catch(() => ({}))).error ?? "Upload failed"); setStep(null); return; }
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl; while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1); if (!line) continue;
          const ev: RankEvent = JSON.parse(line);
          if (ev.type === "step") setStep(ev.message);
          else if (ev.type === "error") { setError(ev.message); setStep(null); }
          else { setRanked(ev.ranked); setProfile(ev.profile); setStep(null); }
        }
      }
    } catch { setError("Network error"); setStep(null); }
  }, []);

  const base: Item[] = ranked ?? openings;
  const allTags = useMemo(() => [...new Set(openings.flatMap((o) => o.tags))].sort(), [openings]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const f = base.filter((o) =>
      (!onlyOpen || o.isAcceptingApplication) && (!tag || o.tags.includes(tag)) &&
      (!s || `${o.title} ${o.company.nameEn} ${o.company.nameTh} ${o.tags.join(" ")}`.toLowerCase().includes(s)));
    const key = (o: Item) => sort === "pay" ? o.pay ?? 0 : sort === "reviews" ? o.rating?.stars ?? 0 : sort === "competition" ? -(o.quota ? o.draftCount / o.quota : 0) : o.score ?? 0;
    return sort === "score" && !ranked ? f : [...f].sort((a, b) => key(b) - key(a));
  }, [base, q, tag, onlyOpen, sort, ranked]);

  const top5 = ranked?.filter((o) => o.isAcceptingApplication).slice(0, 5) ?? [];

  return (
    <main className="mx-auto max-w-5xl px-5 sm:px-8 py-10">
      <header>
        <p className="font-mono text-xs tracking-widest text-mute uppercase">CEDT Intern Portal · Session 1/2026</p>
        <h1 className="font-serif text-6xl sm:text-8xl leading-[0.9] mt-3">Find your five.</h1>
        <p className="mt-4 max-w-xl text-mute">Drop your resume. Every opening gets scored against it — you only get five picks, so make them count.</p>
      </header>

      <section
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) upload(f); }}
        className={`mt-8 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${drag ? "border-signal bg-signal-soft" : "border-line bg-card"}`}
      >
        <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        {step ? (
          <p role="status" className="font-mono text-sm"><span className="inline-block size-2 rounded-full bg-signal animate-pulse mr-2" />{step}…</p>
        ) : (
          <>
            <p className="text-lg">{ranked ? "Rank again with another resume" : "Drop resume PDF here"}</p>
            <button onClick={() => fileRef.current?.click()} className="mt-3 rounded-lg bg-ink text-paper px-5 py-2.5 font-medium hover:bg-signal transition-colors">Choose PDF</button>
            <p className="mt-2 font-mono text-xs text-mute">Max 4 MB · processed in memory, never stored</p>
          </>
        )}
      </section>

      {error && <p role="alert" className="mt-4 rounded-lg border border-signal bg-signal-soft px-4 py-3 text-sm">{error}</p>}

      {profile && (
        <section className="mt-8 rise">
          <h2 className="font-mono text-xs uppercase tracking-widest text-mute">Read from your resume</h2>
          <p className="mt-2 max-w-2xl">{profile.summary}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">{profile.skills.slice(0, 16).map((s) => <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-ink text-paper">{s}</span>)}</div>
        </section>
      )}

      {top5.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-4xl">Your top five</h2>
          <div className="mt-4 grid gap-3">{top5.map((o, i) => <OpeningCard key={o.openingId} o={o} rank={i + 1} onOpen={() => setSelected(o)} />)}</div>
        </section>
      )}

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-4xl">{ranked ? "All openings, ranked" : "All openings"} <span className="font-mono text-sm text-mute align-middle">{list.length}</span></h2>
          <div className="flex flex-wrap gap-2 text-sm">
            <input aria-label="Search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="bg-card border border-line rounded-lg px-3 py-2 w-40" />
            <select aria-label="Tag" value={tag} onChange={(e) => setTag(e.target.value)} className="bg-card border border-line rounded-lg px-3 py-2 max-w-40">
              <option value="">All tags</option>{allTags.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="bg-card border border-line rounded-lg px-3 py-2">
              <option value="score">{ranked ? "Best fit" : "Default"}</option><option value="reviews">Best reviewed</option><option value="pay">Highest pay</option><option value="competition">Least competition</option>
            </select>
            <label className="flex items-center gap-2 px-2"><input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />Open only</label>
          </div>
        </div>
        <div className="mt-4 grid gap-3">
          {list.map((o, i) => <OpeningCard key={o.openingId} o={o} rank={ranked && sort === "score" ? i + 1 : undefined} onOpen={() => setSelected(o)} />)}
          {!list.length && !error && <p className="text-mute py-10 text-center">{openings.length ? "Nothing matches." : "Loading openings…"}</p>}
        </div>
      </section>

      <OpeningDrawer o={selected} onClose={() => setSelected(null)} />
    </main>
  );
}

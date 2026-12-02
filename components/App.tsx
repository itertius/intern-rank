"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Item, Opening, RankedOpening, RankEvent, ResumeProfile, SessionInfo } from "@/lib/types";
import { competition, deadlineLabel } from "@/lib/format";
import { usePicks } from "@/lib/picks";
import { Compare } from "./Compare";
import { OpeningCard } from "./OpeningCard";
import { OpeningDrawer } from "./OpeningDrawer";
import { TrayPanel } from "./TrayPanel";

type Sort = "score" | "reviews" | "pay" | "competition";

function friendlyError(msg: string, code?: string) {
  if (code === "portal-auth") return "The portal login used by this app has expired. Ask the site owner to refresh it, then try again.";
  if (/quota|429|RESOURCE_EXHAUSTED|rate/i.test(msg)) return "The AI service is busy or out of free quota. Wait a minute and upload your resume again.";
  return msg;
}

export function App() {
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [ranked, setRanked] = useState<RankedOpening[] | null>(null);
  const [profile, setProfile] = useState<ResumeProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<string | null>(null);
  const [selected, setSelected] = useState<Item | null>(null);
  const [trayOpen, setTrayOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [pending, setPending] = useState<Item | null>(null);
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const [announce, setAnnounce] = useState("");
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [sort, setSort] = useState<Sort>("score");
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const slots = session?.slots ?? 5;
  const picksStore = usePicks(slots);

  useEffect(() => {
    fetch("/api/openings").then(async (r) => {
      const j = await r.json();
      if (!r.ok) setError(friendlyError(j.error ?? "Failed to load openings", j.code));
      else { setOpenings(j.openings); setSession(j.session); picksStore.prune(new Set(j.openings.map((o: Opening) => o.openingId))); }
    }).catch(() => setError("Couldn't load the openings. Check your connection and reload."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const upload = useCallback(async (file: File) => {
    setError(null); setStep("Uploading your resume"); setRanked(null);
    const fd = new FormData(); fd.set("resume", file);
    try {
      const res = await fetch("/api/rank", { method: "POST", body: fd });
      if (!res.ok || !res.body) { setError(friendlyError((await res.json().catch(() => ({}))).error ?? "Upload failed", undefined)); setStep(null); return; }
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl; while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1); if (!line) continue;
          const ev: RankEvent = JSON.parse(line);
          if (ev.type === "step") setStep(ev.message);
          else if (ev.type === "error") { setError(friendlyError(ev.message, ev.code)); setStep(null); }
          else { setRanked(ev.ranked); setProfile(ev.profile); setStep(null); setAnnounce(`Ranked ${ev.ranked.length} openings against your resume.`); }
        }
      }
    } catch { setError("Network error. Check your connection and try again."); setStep(null); }
  }, []);

  const base: Item[] = ranked ?? openings;
  const byId = useMemo(() => new Map(base.map((o) => [o.openingId, o])), [base]);
  const picks = useMemo(() => picksStore.ids.map((id) => byId.get(id)).filter((o): o is Item => !!o), [picksStore.ids, byId]);
  const pickIndex = useCallback((id: number) => picksStore.ids.indexOf(id), [picksStore.ids]);
  const full = picks.length >= slots;
  const rankOf = useMemo(() => new Map((ranked ?? []).filter((o) => o.aiReviewed).map((o, i) => [o.openingId, i + 1])), [ranked]);

  const allTags = useMemo(() => [...new Set(openings.flatMap((o) => o.tags))].sort(), [openings]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const f = base.filter((o) =>
      (!onlyOpen || o.isAcceptingApplication) && (!tag || o.tags.includes(tag)) &&
      (!s || `${o.title} ${o.company.nameEn} ${o.company.nameTh} ${o.tags.join(" ")}`.toLowerCase().includes(s)));
    const key = (o: Item) => sort === "pay" ? o.pay ?? 0 : sort === "reviews" ? o.rating?.stars ?? 0 : sort === "competition" ? -competition(o) : o.score ?? 0;
    return sort === "score" && !ranked ? f : [...f].sort((a, b) => key(b) - key(a));
  }, [base, q, tag, onlyOpen, sort, ranked]);

  const isDesktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

  const add = (o: Item) => { picksStore.add(o.openingId); setAnnounce(`Added ${o.title} as pick ${picks.length + 1} of ${slots}.`); };
  const remove = (o: Item) => { picksStore.remove(o.openingId); setAnnounce(`Removed ${o.title} from your five.`); };
  const startSwap = (o: Item) => { setPending(o); setSelected(null); if (!isDesktop()) setTrayOpen(true); setAnnounce("Your five is full. Choose which pick to replace."); };
  const replace = (oldId: number) => {
    if (!pending) return;
    picksStore.replace(oldId, pending.openingId);
    setAnnounce(`Replaced a pick with ${pending.title}.`);
    setPending(null);
  };
  const move = (id: number, dir: -1 | 1) => {
    const i = picksStore.ids.indexOf(id), t = byId.get(id)?.title ?? "pick";
    picksStore.move(id, dir);
    setAnnounce(`Moved ${t} to position ${i + dir + 1} of ${picks.length}.`);
  };
  const fillTop = () => {
    const open = (ranked ?? []).filter((o) => o.isAcceptingApplication && o.aiReviewed && !picksStore.ids.includes(o.openingId));
    open.slice(0, slots - picks.length).forEach((o) => picksStore.add(o.openingId));
    setAnnounce(`Filled your five with the best matches.`);
  };
  const copy = async () => {
    const text = [`My ${picks.length} picks, in rank order:`, ...picks.map((o, i) => `${i + 1}. ${o.company.nameEn || o.company.nameTh}: ${o.title}\n   ${o.portalUrl}`)].join("\n");
    try { await navigator.clipboard.writeText(text); setCopied("ok"); } catch { setCopied("fail"); }
    setTimeout(() => setCopied("idle"), 4000);
  };

  const tray = (
    <TrayPanel slots={slots} picks={picks} pending={pending} copied={copied}
      onOpen={(o) => { setTrayOpen(false); setSelected(o); }} onRemove={(id) => { const o = byId.get(id); if (o) remove(o); }}
      onMove={move} onReplace={replace} onCancelPending={() => setPending(null)}
      onCompare={() => { setTrayOpen(false); setCompareOpen(true); }} onCopy={copy} />
  );

  const deadline = deadlineLabel(session?.rankingDeadline ?? null);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-10 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10 lg:pb-16">
      <main>
        <header>
          <h1 className="font-serif text-6xl leading-[0.92] sm:text-8xl">Find your five.</h1>
          <p className="mt-4 max-w-xl text-mute">
            Drop your resume. Every opening is scored against it. You must submit exactly {slots} in the portal, so make them count.
            {session && <> {session.groupTitle} session {session.title}{deadline && <>, ranking closes {deadline}</>}.</>}
          </p>
        </header>

        <section
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) upload(f); }}
          className={`mt-8 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${drag ? "border-signal bg-signal-soft" : "border-line bg-card"}`}
        >
          <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          {step ? (
            <p role="status" className="text-sm"><span className="mr-2 inline-block size-2 rounded-full bg-signal motion-safe:animate-pulse" />{step}…</p>
          ) : (
            <>
              <p className="text-lg">{ranked ? "Rank again with another resume" : "Drop your resume PDF here"}</p>
              <button onClick={() => fileRef.current?.click()} className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-ink px-5 font-medium text-paper transition-colors hover:bg-signal-ink">Choose PDF</button>
              <p className="mt-3 text-sm text-mute">Max 4 MB. Your resume is sent to Google&apos;s Gemini AI to be scored. This app does not store it.</p>
            </>
          )}
        </section>

        {error && <p role="alert" className="mt-4 rounded-lg border border-signal-ink bg-signal-soft px-4 py-3 text-sm">{error}</p>}

        {profile && (
          <section className="rise mt-8">
            <h2 className="text-sm font-medium text-mute">What we read from your resume</h2>
            <p className="mt-2 max-w-2xl">{profile.summary}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">{profile.skills.slice(0, 16).map((s) => <li key={s} className="rounded-full bg-ink px-2 py-0.5 text-xs text-paper">{s}</li>)}</ul>
          </section>
        )}

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-4xl">{ranked ? "All openings, ranked" : "All openings"} <span className="align-middle text-sm text-mute tnum">{list.length}</span></h2>
            {ranked && picks.length < slots && (
              <button onClick={fillTop} className="inline-flex min-h-11 items-center rounded-lg border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper">Start my five with the best matches</button>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <input aria-label="Search openings" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-11 w-44 rounded-lg border border-line bg-card px-3" />
            <select aria-label="Filter by tag" value={tag} onChange={(e) => setTag(e.target.value)} className="min-h-11 max-w-44 rounded-lg border border-line bg-card px-3">
              <option value="">All tags</option>{allTags.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-11 rounded-lg border border-line bg-card px-3">
              <option value="score">{ranked ? "Best fit" : "Default order"}</option><option value="reviews">Best reviewed</option><option value="pay">Highest pay</option><option value="competition">Least competition</option>
            </select>
            <label className="flex min-h-11 items-center gap-2 px-2"><input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />Open to applications only</label>
          </div>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3">
            {list.map((o) => (
              <OpeningCard key={o.openingId} o={o} rank={rankOf.get(o.openingId)} pickIndex={pickIndex(o.openingId)} full={full}
                onOpen={() => setSelected(o)} onAdd={() => add(o)} onRemove={() => remove(o)} onSwap={() => startSwap(o)} />
            ))}
            {!list.length && !error && <p className="py-10 text-center text-mute">{openings.length ? "No openings match these filters." : "Loading openings…"}</p>}
          </div>
        </section>
      </main>

      <aside className="hidden lg:block" aria-label="Your five">
        <div className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-2xl border border-line bg-card p-5">{tray}</div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-paper px-5 py-3 lg:hidden">
        <p className="text-sm"><span className="font-medium">Your five</span> <span className="text-mute tnum">{picks.length} of {slots}</span></p>
        <button onClick={() => setTrayOpen(true)} className="inline-flex min-h-11 items-center rounded-lg bg-ink px-5 text-sm font-medium text-paper hover:bg-signal-ink">View your five</button>
      </div>

      <div role="status" aria-live="polite" className="sr-only">{announce}</div>

      <OpeningDrawer o={selected} pickIndex={selected ? pickIndex(selected.openingId) : -1} full={full} onClose={() => setSelected(null)}
        onAdd={() => selected && add(selected)} onRemove={() => selected && remove(selected)} onSwap={() => selected && startSwap(selected)} />
      <Compare open={compareOpen} picks={picks} onClose={() => setCompareOpen(false)} />
      <TrayModal open={trayOpen} onClose={() => setTrayOpen(false)}>{tray}</TrayModal>
    </div>
  );
}

import { Close } from "./Icons";
import { Modal } from "./Modal";
function TrayModal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal open={open} onClose={onClose} label="Your five" variant="sheet">
      <div className="flex justify-end px-4 pt-3">
        <button autoFocus onClick={onClose} aria-label="Close your five" className="grid size-11 place-items-center rounded-lg text-mute hover:bg-line/60 hover:text-ink"><Close width={20} height={20} /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
    </Modal>
  );
}

"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_INTERESTS, DEFAULT_PREFS, type InterestScores, type Interests as InterestsT, type Item, type NoteBody, type Opening, type Prefs, type RankedOpening, type RankEvent, type RankingData, type ResumeProfile, type SessionInfo, type Usage } from "@/lib/types";
import { competition, deadlineLabel, prefMatches, prefsActive } from "@/lib/format";
import { merge } from "@/lib/merge";
import { authClient } from "@/lib/auth-client";
import { hydratePicks, usePicks } from "@/lib/picks";
import { Compare } from "./Compare";
import { OpeningCard } from "./OpeningCard";
import { OpeningDrawer } from "./OpeningDrawer";
import { TrayPanel } from "./TrayPanel";
import { PrefsPanel } from "./Prefs";
import { Interests } from "./Interests";
import { AppBar } from "./AppBar";
import { blended } from "@/lib/interests";

type Sort = "score" | "reviews" | "pay" | "competition";

function friendlyError(msg: string, code?: string) {
  if (code === "portal-auth") return "The portal login used by this app has expired. Ask the site owner to refresh it, then try again.";
  if (code === "cap") return msg;
  if (code === "ai-quota") return msg;
  if (/quota|429|RESOURCE_EXHAUSTED|rate/i.test(msg)) return "The AI service is busy or out of free quota. Wait a minute and upload your resume again.";
  return msg;
}

export function App() {
  const router = useRouter();
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [fresh, setFresh] = useState<RankedOpening[] | null>(null);
  const [savedRanking, setSavedRanking] = useState<RankingData | null>(null);
  const [profile, setProfile] = useState<ResumeProfile | null>(null);
  const [me, setMe] = useState<{ name: string; email: string } | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [staleSince, setStaleSince] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [notes, setNotes] = useState<Record<number, NoteBody>>({});
  const [saved, setSaved] = useState<InterestsT>(DEFAULT_INTERESTS);
  const [iScores, setIScores] = useState<InterestScores>({});
  const [draftTags, setDraftTags] = useState<string[]>([]);
  const [draftNote, setDraftNote] = useState("");
  const [iBusy, setIBusy] = useState(false);
  const [iError, setIError] = useState<string | null>(null);
  const weightTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteError, setNoteError] = useState<{ id: number; msg: string } | null>(null);
  const prefTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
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
    const mine = fetch("/api/me").then((r) => (r.ok ? r.json() : null)).catch(() => null);
    Promise.all([fetch("/api/openings"), mine]).then(async ([r, m]) => {
      const j = await r.json();
      if (m) { setMe(m.user); setUsage(m.usage); setProfile(m.profile); setSavedRanking(m.ranking); setPrefs(m.prefs); setNotes(m.notes ?? {}); setSaved(m.interests); setIScores(m.interestScores ?? {}); setDraftTags(m.interests.tags); setDraftNote(m.interests.note); hydratePicks(m.picks); }
      if (!r.ok) setError(friendlyError(j.error ?? "Failed to load openings", j.code));
      else {
        setOpenings(j.openings); setSession(j.session); setStaleSince(j.staleSince ?? null);
        picksStore.prune(new Set(j.openings.map((o: Opening) => o.openingId)));
      }
    }).catch(() => setError("Couldn't load the openings. Check your connection and reload."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const savedRanked = useMemo(
    () => (savedRanking && openings.length ? merge(openings, new Map(savedRanking.local), new Map(savedRanking.ai.map((r) => [r.openingId, r]))) : null),
    [savedRanking, openings],
  );
  const ranked = fresh ?? (step ? null : savedRanked);

  const rank = useCallback(async (file?: File) => {
    setError(null); setStep(file ? "Uploading your resume" : "Starting"); setFresh(null);
    try {
      let init: RequestInit;
      if (file) { const fd = new FormData(); fd.set("resume", file); init = { method: "POST", body: fd }; }
      else init = { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ useSaved: true }) };
      const res = await fetch("/api/rank", init);
      if (!res.ok || !res.body) { const j = await res.json().catch(() => ({})); setError(friendlyError(j.error ?? "Upload failed", j.code)); setStep(null); return; }
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl; while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1); if (!line) continue;
          const ev: RankEvent = JSON.parse(line);
          if (ev.type === "step") setStep(ev.message);
          else if (ev.type === "error") { setError(friendlyError(ev.message, ev.code)); setStep(null); }
          else { setFresh(ev.ranked); setProfile(ev.profile); setUsage(ev.usage); setStaleSince(ev.staleSince); setStep(null); setAnnounce(`Ranked ${ev.ranked.length} openings against your resume.`); }
        }
      }
    } catch { setError("Network error. Check your connection and try again."); setStep(null); }
  }, []);

  const upload = rank;
  const capped = !!usage && usage.rank.used >= usage.rank.limit;
  const updatePrefs = (next: Prefs) => {
    setPrefs(next);
    clearTimeout(prefTimer.current);
    prefTimer.current = setTimeout(() => {
      fetch("/api/prefs", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(next), keepalive: true }).catch(() => {});
    }, 500);
  };
  const hasInterests = Object.keys(iScores).length > 0;
  const postInterests = (body: InterestsT) => fetch("/api/interests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const applyInterests = async () => {
    setIBusy(true); setIError(null);
    try {
      const res = await postInterests({ tags: draftTags, note: draftNote, weight: saved.weight });
      const j = await res.json();
      if (!res.ok) setIError(j.error ?? "Couldn't score your interests. Try again.");
      else {
        setSaved(j.interests); setIScores(j.scores); setUsage(j.usage);
        if (Object.keys(j.scores).length) setSort("score");
        setAnnounce(Object.keys(j.scores).length ? "Openings are now ranked by your interests too." : "Interests cleared.");
      }
    } catch { setIError("Network error. Try again."); }
    setIBusy(false);
  };
  const setWeight = (w: number) => {
    setSaved((s) => ({ ...s, weight: w }));
    clearTimeout(weightTimer.current);
    // Saved tags/note only: changing the weight must never trigger a new AI scoring.
    weightTimer.current = setTimeout(() => { postInterests({ tags: saved.tags, note: saved.note, weight: w }).catch(() => {}); }, 500);
  };
  const dirty = JSON.stringify([draftTags, draftNote.trim()]) !== JSON.stringify([saved.tags, saved.note]);
  const tagsByFreq = useMemo(() => {
    const n = new Map<string, number>(); openings.forEach((o) => o.tags.forEach((t) => n.set(t, (n.get(t) ?? 0) + 1)));
    return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [openings]);

  const writeNote = async (o: Item) => {
    setNoteBusy(true); setNoteError(null);
    try {
      const res = await fetch("/api/notes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ openingId: o.openingId }) });
      const j = await res.json();
      if (!res.ok) setNoteError({ id: o.openingId, msg: j.error ?? "Couldn't write notes. Try again." });
      else { setNotes((n) => ({ ...n, [o.openingId]: j.note })); setUsage(j.usage); setAnnounce(`Tailor notes written for ${o.title}.`); }
    } catch { setNoteError({ id: o.openingId, msg: "Network error. Try again." }); }
    setNoteBusy(false);
  };
  const signOut = async () => { await authClient.signOut(); router.replace("/login"); };
  const deleteMe = async () => {
    if (!window.confirm("Delete your saved resume summary, ranking, picks and account from this app? This can't be undone.")) return;
    await fetch("/api/me", { method: "DELETE" });
    await signOut();
  };

  const base: Item[] = ranked ?? openings;
  const byId = useMemo(() => new Map(base.map((o) => [o.openingId, o])), [base]);
  const picks = useMemo(() => picksStore.ids.map((id) => byId.get(id)).filter((o): o is Item => !!o), [picksStore.ids, byId]);
  const pickIndex = useCallback((id: number) => picksStore.ids.indexOf(id), [picksStore.ids]);
  const full = picks.length >= slots;
  const rankOf = useMemo(() => new Map((ranked ?? []).filter((o) => o.aiReviewed).map((o, i) => [o.openingId, i + 1])), [ranked]);

  const allTags = useMemo(() => [...new Set(openings.flatMap((o) => o.tags))].sort(), [openings]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const f = base.filter((o) => {
      const m = prefMatches(o, prefs);
      return (!onlyOpen || o.isAcceptingApplication) && (!tag || o.tags.includes(tag)) &&
        (!prefs.strict || (m.pay !== false && m.mode !== false)) &&
        (!s || `${o.title} ${o.company.nameEn} ${o.company.nameTh} ${o.tags.join(" ")}`.toLowerCase().includes(s));
    });
    // Preferences that aren't "strict" lift matching openings in the fit order.
    const boost = (o: Item) => { const m = prefMatches(o, prefs); return (m.pay ? 8 : 0) + (m.mode ? 8 : 0); };
    const key = (o: Item) => sort === "pay" ? o.pay ?? 0 : sort === "reviews" ? o.rating?.stars ?? 0 : sort === "competition" ? -competition(o) : (hasInterests ? blended(o, iScores, saved.weight) : (o.score ?? 0)) + boost(o);
    return sort === "score" && !ranked && !hasInterests && !prefsActive(prefs) ? f : [...f].sort((a, b) => key(b) - key(a));
  }, [base, q, tag, onlyOpen, sort, ranked, prefs, hasInterests, iScores, saved.weight]);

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
    <>
    <a href="#openings" className="skip-link">Skip to openings</a>
    <AppBar>
      {me && <span className="hidden max-w-40 truncate text-[#b8c2da] sm:inline">{me.name}</span>}
      <button onClick={signOut} className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 text-sm font-medium text-[#eef2ff] transition-colors hover:border-white/40">Sign out</button>
    </AppBar>
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-28 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10 lg:pb-16">
      <main>
        <header>
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">Find your five.</h1>
          <p className="mt-4 max-w-xl text-mute">
            Drop your resume. Every opening is scored against it. You must submit exactly {slots} in the portal, so make them count.
            {session && <> {session.groupTitle} session {session.title}{deadline && <>, ranking closes {deadline}</>}.</>}
          </p>
        </header>

        <section
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f && !capped) upload(f); }}
          className={`mt-8 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${drag ? "border-signal bg-signal-soft" : "border-line bg-card"}`}
        >
          <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          {step ? (
            <p role="status" className="text-sm"><span className="mr-2 inline-block size-2 rounded-full bg-signal motion-safe:animate-pulse" />{step}…</p>
          ) : (
            <>
              <p className="text-lg">{ranked ? "Rank again with another resume" : "Drop your resume PDF here"}</p>
              <button onClick={() => fileRef.current?.click()} disabled={capped} className="mt-3 inline-flex min-h-11 items-center rounded-full bg-cta px-5 font-bold text-cta-text transition-colors hover:brightness-110 disabled:opacity-40 disabled:hover:bg-cta">Choose PDF</button>
              {profile && (
                <button onClick={() => rank()} disabled={capped} className="ml-2 mt-3 inline-flex min-h-11 items-center rounded-full border border-ink px-4 font-medium transition-colors hover:bg-ink hover:text-paper disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink">Re-rank with my saved resume</button>
              )}
              <p className="mt-3 text-sm text-mute">
                Max 4 MB. The PDF is sent to Google&apos;s Gemini AI to be scored, then discarded. We keep only a short summary of your skills so your ranking and picks are here next time.
                {usage && !usage.unlimited && (capped
                  ? <> You&apos;ve used all {usage.rank.limit} rankings for today. Your last ranking stays saved; come back tomorrow.</>
                  : <> {usage.rank.limit - usage.rank.used} of {usage.rank.limit} rankings left today.</>)}
              </p>
            </>
          )}
        </section>

        {staleSince && (
          <p role="status" className="mt-4 rounded-lg border border-line bg-card px-4 py-3 text-sm">
            Openings shown are from {new Date(staleSince).toLocaleString()}. The portal login used by this app has expired, so seats and draft counts may be out of date.
          </p>
        )}
        {error && <p role="alert" className="mt-4 rounded-lg border border-signal-ink bg-signal-soft px-4 py-3 text-sm">{error}</p>}

        {profile && (
          <section className="rise mt-8">
            <h2 className="text-sm font-medium text-mute">What we read from your resume</h2>
            <p className="mt-2 max-w-2xl">{profile.summary}</p>
            <ul className="mt-3 flex flex-wrap gap-2">{profile.skills.slice(0, 16).map((s) => <li key={s} className="rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-medium">{s}</li>)}</ul>
          </section>
        )}

        <Interests tags={tagsByFreq} draftTags={draftTags} note={draftNote} weight={saved.weight} hasScores={hasInterests} dirty={dirty}
          busy={iBusy} error={iError} left={usage && !usage.unlimited ? Math.max(0, usage.interests.limit - usage.interests.used) : null}
          onTags={setDraftTags} onNote={setDraftNote} onWeight={setWeight} onApply={applyInterests} />

        <section id="openings" className="mt-12 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{ranked ? "All openings, ranked" : "All openings"} <span className="align-middle text-sm text-mute tnum">{list.length}</span></h2>
            {ranked && picks.length < slots && (
              <button onClick={fillTop} className="inline-flex min-h-11 items-center rounded-full border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper">Start my five with the best matches</button>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <input aria-label="Search openings" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-11 w-44 rounded-lg border border-line bg-card px-3" />
            <select aria-label="Filter by tag" value={tag} onChange={(e) => setTag(e.target.value)} className="min-h-11 max-w-44 rounded-lg border border-line bg-card px-3">
              <option value="">All tags</option>{allTags.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-11 rounded-lg border border-line bg-card px-3">
              <option value="score">{hasInterests ? "Best match (resume + interests)" : ranked ? "Best fit" : "Default order"}</option><option value="reviews">Best reviewed</option><option value="pay">Highest pay</option><option value="competition">Least competition</option>
            </select>
            <label className="flex min-h-11 items-center gap-2 px-2"><input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />Open to applications only</label>
          </div>
          <div className="mt-3"><PrefsPanel prefs={prefs} onChange={updatePrefs} /></div>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3">
            {list.map((o) => (
              <OpeningCard key={o.openingId} o={o} rank={hasInterests ? undefined : rankOf.get(o.openingId)} interest={iScores[o.openingId]} pickIndex={pickIndex(o.openingId)} full={full}
                onOpen={() => setSelected(o)} onAdd={() => add(o)} onRemove={() => remove(o)} onSwap={() => startSwap(o)} />
            ))}
            {!list.length && !error && <p className="py-10 text-center text-mute">{openings.length ? "No openings match these filters." : "Loading openings…"}</p>}
          </div>
        </section>
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line pt-6 text-sm text-mute">
          <p className="max-w-md">Unofficial. Not made or endorsed by the CEDT portal or Chulalongkorn University.</p>
          <p className="flex flex-wrap gap-x-5">
            <button onClick={deleteMe} className="min-h-11 hover:text-ink hover:underline">Delete my data</button>
            <a href="https://witsanupong-kolakul.com" className="inline-flex min-h-11 items-center hover:text-ink hover:underline">Made by Witsanupong Kolakul</a>
          </p>
        </footer>
      </main>

      <aside className="hidden lg:block" aria-label="Your five">
        <div className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-2xl border border-line bg-card p-5">{tray}</div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-paper px-5 py-3 lg:hidden">
        <p className="text-sm"><span className="font-medium">Your five</span> <span className="text-mute tnum">{picks.length} of {slots}</span></p>
        <button onClick={() => setTrayOpen(true)} className="inline-flex min-h-11 items-center rounded-full bg-cta px-5 text-sm font-bold text-cta-text hover:brightness-110">View your five</button>
      </div>

      <div role="status" aria-live="polite" className="sr-only">{announce}</div>

      <OpeningDrawer o={selected} interest={selected ? iScores[selected.openingId] : undefined} pickIndex={selected ? pickIndex(selected.openingId) : -1} full={full} onClose={() => setSelected(null)}
        onAdd={() => selected && add(selected)} onRemove={() => selected && remove(selected)} onSwap={() => selected && startSwap(selected)}
        notes={{ hasProfile: !!profile, note: selected ? notes[selected.openingId] ?? null : null, busy: noteBusy, error: noteError && noteError.id === selected?.openingId ? noteError.msg : null,
          left: usage && !usage.unlimited ? Math.max(0, usage.notes.limit - usage.notes.used) : null, onWrite: () => selected && writeNote(selected) }} />
      <Compare open={compareOpen} picks={picks} tailor={notes} onClose={() => setCompareOpen(false)} />
      <TrayModal open={trayOpen} onClose={() => setTrayOpen(false)}>{tray}</TrayModal>
    </div>
    </>
  );
}

import { Close } from "./Icons";
import { Modal } from "./Modal";
function TrayModal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal open={open} onClose={onClose} label="Your five" variant="sheet">
      <div className="flex justify-end px-4 pt-3">
        <button autoFocus onClick={onClose} aria-label="Close your five" className="grid size-11 place-items-center rounded-full text-mute hover:bg-line/60 hover:text-ink"><Close width={20} height={20} /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
    </Modal>
  );
}

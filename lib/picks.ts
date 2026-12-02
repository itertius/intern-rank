"use client";
import { useCallback, useSyncExternalStore } from "react";

// Picks live on the server (synced across devices). This module keeps an in-memory copy
// so the UI is instant, and saves changes with a short debounce.
const LEGACY_KEY = "intern-rank:picks:v1";

type Snap = { ids: number[]; hydrated: boolean };
let snap: Snap = { ids: [], hydrated: false };
const SERVER: Snap = { ids: [], hydrated: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const getSnap = () => snap;
const getServerSnap = () => SERVER;

let timer: ReturnType<typeof setTimeout> | undefined;
function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    fetch("/api/picks", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids: snap.ids }), keepalive: true })
      .catch(() => {});
  }, 400);
}
function set(ids: number[]) { snap = { ...snap, ids }; emit(); save(); }

/** Load picks from the server. If the server has none, adopt picks saved in this browser before accounts existed. */
export function hydratePicks(serverIds: number[]) {
  let ids = serverIds;
  let migrated = false;
  if (!ids.length) {
    try {
      const old = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? "[]");
      if (Array.isArray(old)) { ids = old.filter((n) => Number.isInteger(n)).slice(0, 10); migrated = ids.length > 0; }
      localStorage.removeItem(LEGACY_KEY);
    } catch { /* ignore */ }
  }
  snap = { ids, hydrated: true };
  emit();
  if (migrated) save();
}

/** The student's ordered picks (opening ids). */
export function usePicks(slots: number) {
  const { ids: all, hydrated } = useSyncExternalStore(subscribe, getSnap, getServerSnap);
  const ids = all.slice(0, slots);
  const cur = () => snap.ids.slice(0, slots);

  const add = useCallback((id: number) => { const p = cur(); if (!p.includes(id) && p.length < slots) set([...p, id]); }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps
  const remove = useCallback((id: number) => set(cur().filter((x) => x !== id)), [slots]); // eslint-disable-line react-hooks/exhaustive-deps
  const replace = useCallback((oldId: number, newId: number) => { const p = cur(); if (!p.includes(newId)) set(p.map((x) => (x === oldId ? newId : x))); }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps
  const move = useCallback((id: number, dir: -1 | 1) => {
    const p = cur(), i = p.indexOf(id), j = i + dir;
    if (i < 0 || j < 0 || j >= p.length) return;
    [p[i], p[j]] = [p[j], p[i]]; set(p);
  }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps
  const prune = useCallback((valid: Set<number>) => { const p = cur(); if (!p.every((x) => valid.has(x))) set(p.filter((x) => valid.has(x))); }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps

  return { ids, hydrated, add, remove, replace, move, prune };
}

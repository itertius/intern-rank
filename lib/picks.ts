"use client";
import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "intern-rank:picks:v1";
const listeners = new Set<() => void>();

const read = () => localStorage.getItem(KEY) ?? "[]";
const readServer = () => "[]";
const subscribe = (l: () => void) => {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => { listeners.delete(l); window.removeEventListener("storage", l); };
};
const parse = (raw: string): number[] => {
  try { const v = JSON.parse(raw); return Array.isArray(v) ? v.filter((n) => typeof n === "number") : []; } catch { return []; }
};
const write = (ids: number[]) => { localStorage.setItem(KEY, JSON.stringify(ids)); listeners.forEach((l) => l()); };

/** The student's ordered picks (opening ids), kept in this browser only. */
export function usePicks(slots: number) {
  const raw = useSyncExternalStore(subscribe, read, readServer);
  const ids = useMemo(() => parse(raw).slice(0, slots), [raw, slots]);
  const cur = () => parse(read()).slice(0, slots);

  const add = useCallback((id: number) => { const p = cur(); if (!p.includes(id) && p.length < slots) write([...p, id]); }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps
  const remove = useCallback((id: number) => write(cur().filter((x) => x !== id)), [slots]); // eslint-disable-line react-hooks/exhaustive-deps
  const replace = useCallback((oldId: number, newId: number) => { const p = cur(); if (!p.includes(newId)) write(p.map((x) => (x === oldId ? newId : x))); }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps
  const move = useCallback((id: number, dir: -1 | 1) => {
    const p = cur(), i = p.indexOf(id), j = i + dir;
    if (i < 0 || j < 0 || j >= p.length) return;
    [p[i], p[j]] = [p[j], p[i]]; write(p);
  }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps
  const prune = useCallback((valid: Set<number>) => { const p = cur(); if (!p.every((x) => valid.has(x))) write(p.filter((x) => valid.has(x))); }, [slots]); // eslint-disable-line react-hooks/exhaustive-deps

  return { ids, add, remove, replace, move, prune };
}

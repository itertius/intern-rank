"use client";
import { prefsActive } from "@/lib/format";
import type { Prefs } from "@/lib/types";

const MODES = ["On-Site", "Hybrid", "Work From Home"];
const PAY = [200, 300, 400, 500];

export function PrefsPanel({ prefs, onChange }: { prefs: Prefs; onChange: (p: Prefs) => void }) {
  const active = prefsActive(prefs);
  const toggleMode = (m: string) => onChange({ ...prefs, modes: prefs.modes.includes(m) ? prefs.modes.filter((x) => x !== m) : [...prefs.modes, m] });
  return (
    <details className="rounded-lg border border-line bg-card" open={active > 0 ? true : undefined}>
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-medium">
        My preferences{active > 0 && <span className="rounded-full bg-cta px-2 py-0.5 text-xs font-bold text-cta-text tnum">{active}</span>}
      </summary>
      <div className="space-y-4 border-t border-line px-3 py-4 text-sm">
        <div>
          <label htmlFor="minpay" className="font-medium">Minimum pay</label>
          <select
            id="minpay" value={prefs.minPay ?? ""} onChange={(e) => onChange({ ...prefs, minPay: e.target.value ? Number(e.target.value) : null })}
            className="ml-3 min-h-11 rounded-lg border border-line bg-paper px-3"
          >
            <option value="">Any</option>
            {PAY.map((p) => <option key={p} value={p}>{p} baht a day or more</option>)}
          </select>
          <p className="mt-1 text-xs text-mute">Monthly pay is counted as 22 working days. Openings with no pay listed don&apos;t meet a minimum.</p>
        </div>
        <fieldset>
          <legend className="font-medium">Work mode</legend>
          <div className="mt-1 flex flex-wrap gap-x-5">
            {MODES.map((m) => (
              <label key={m} className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={prefs.modes.includes(m)} onChange={() => toggleMode(m)} />{m}</label>
            ))}
          </div>
        </fieldset>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={prefs.strict} onChange={(e) => onChange({ ...prefs, strict: e.target.checked })} />
          Hide openings that don&apos;t match (otherwise they just rank lower)
        </label>
        {active > 0 && <button onClick={() => onChange({ minPay: null, modes: [], strict: false })} className="min-h-11 font-medium text-signal-ink underline underline-offset-2">Clear preferences</button>}
      </div>
    </details>
  );
}

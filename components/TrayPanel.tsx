import type { Item } from "@/lib/types";
import { balance } from "@/lib/odds";
import { Close, Copy, Down, Swap, Up } from "./Icons";

type Props = {
  slots: number;
  picks: Item[];
  pending: Item | null;
  copied: "idle" | "ok" | "fail";
  onOpen: (o: Item) => void;
  onRemove: (id: number) => void;
  onMove: (id: number, dir: -1 | 1) => void;
  onReplace: (oldId: number) => void;
  onCancelPending: () => void;
  onCompare: () => void;
  onCopy: () => void;
};

const iconBtn = "grid size-11 place-items-center rounded-full text-mute hover:bg-line/60 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

export function TrayPanel({ slots, picks, pending, copied, onOpen, onRemove, onMove, onReplace, onCancelPending, onCompare, onCopy }: Props) {
  const bal = balance(picks);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold sm:text-2xl">Your five</h2>
        <p className="text-sm text-mute tnum">{picks.length} of {slots}</p>
      </div>
      <p className="mt-1 text-sm text-mute">The portal needs exactly {slots}. Order matters: rank them in this order there.</p>

      {pending && (
        <div role="alert" className="mt-4 rounded-lg bg-signal-soft p-3 text-sm">
          <p>Your five is full. Choose which pick to replace with <strong>{pending.title}</strong>.</p>
          <button onClick={onCancelPending} className="mt-2 inline-flex min-h-11 items-center rounded-full px-3 font-medium text-signal-ink underline underline-offset-2">Cancel swap</button>
        </div>
      )}

      <ol className="mt-4 space-y-2">
        {Array.from({ length: slots }, (_, i) => {
          const o = picks[i];
          if (!o) {
            return <li key={i} className="flex min-h-14 items-center gap-3 rounded-lg border border-dashed border-line px-3 text-sm text-mute"><span className="w-5 tnum">{i + 1}</span>Empty. Add an opening.</li>;
          }
          return (
            <li key={o.openingId} className="rounded-lg border border-line bg-card px-3 py-2">
              <div className="flex items-start gap-3">
                <span className="w-5 pt-2.5 text-sm text-mute tnum">{i + 1}</span>
                <button onClick={() => onOpen(o)} className="min-w-0 flex-1 py-1.5 text-left">
                  <span className="block truncate text-xs text-mute">{o.company.nameEn || o.company.nameTh}</span>
                  <span className="block text-sm font-medium leading-snug">{o.title}</span>
                </button>
              </div>
              <div className="mt-1 flex items-center justify-end gap-0.5">
                {pending ? (
                  <button onClick={() => onReplace(o.openingId)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-signal-ink hover:bg-signal-soft"><Swap /> Replace this</button>
                ) : (
                  <>
                    <button className={iconBtn} disabled={i === 0} onClick={() => onMove(o.openingId, -1)} aria-label={`Move ${o.title} up to position ${i}`}><Up /></button>
                    <button className={iconBtn} disabled={i === picks.length - 1} onClick={() => onMove(o.openingId, 1)} aria-label={`Move ${o.title} down to position ${i + 2}`}><Down /></button>
                    <button className={iconBtn} onClick={() => onRemove(o.openingId)} aria-label={`Remove ${o.title} from your five`}><Close /></button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {bal && (
        <div className="mt-4 text-sm">
          <p><span className="font-medium">Balance</span> <span className="text-mute">{bal.line} (estimate)</span></p>
          {bal.warning && <p role="status" className="mt-2 rounded-lg bg-signal-soft p-3">{bal.warning}</p>}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2">
        <button onClick={onCompare} disabled={picks.length < 2} className="inline-flex min-h-11 items-center justify-center rounded-full bg-cta px-4 text-sm font-bold text-cta-text hover:brightness-110 disabled:opacity-40 disabled:hover:bg-cta">
          Compare your picks
        </button>
        <button onClick={onCopy} disabled={picks.length === 0} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink">
          <Copy /> Copy my five
        </button>
        <p role="status" className="min-h-5 text-sm text-mute">{copied === "ok" ? "Copied, with portal links, in your order." : copied === "fail" ? "Couldn't copy. Select the picks manually." : ""}</p>
      </div>
      <p className="mt-1 text-xs text-mute">Saved to your account, so it&apos;s here on any device.</p>
    </div>
  );
}

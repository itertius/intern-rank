import type { Item } from "@/lib/types";
import { Check, Plus, Swap } from "./Icons";

type Props = {
  item: Item;
  pickIndex: number; // -1 when not picked
  full: boolean;
  onAdd: () => void;
  onRemove: () => void;
  onSwap: () => void;
  className?: string;
};

const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors";

export function PickButton({ item, pickIndex, full, onAdd, onRemove, onSwap, className = "" }: Props) {
  if (pickIndex >= 0) {
    return (
      <button onClick={onRemove} className={`${base} bg-cta text-cta-text hover:brightness-110 ${className}`} aria-label={`Remove ${item.title} from your five (currently pick ${pickIndex + 1})`}>
        <Check /> In your five · #{pickIndex + 1}
      </button>
    );
  }
  if (!item.isAcceptingApplication) {
    return <button disabled className={`${base} border border-line text-mute ${className}`}>Closed to applications</button>;
  }
  if (full) {
    return (
      <button onClick={onSwap} className={`${base} border border-ink hover:bg-ink hover:text-paper ${className}`} aria-label={`Swap ${item.title} into your five`}>
        <Swap /> Swap into your five
      </button>
    );
  }
  return (
    <button onClick={onAdd} className={`${base} border border-ink hover:bg-ink hover:text-paper ${className}`} aria-label={`Add ${item.title} to your five`}>
      <Plus /> Add to my five
    </button>
  );
}

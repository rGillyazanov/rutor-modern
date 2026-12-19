import { parseSubscription } from "@/core/series/parse-subscription";
import type { Subscription } from "@/core/series/types/subscription.types";

class SeriesStore {
  private items = new Map<string, Subscription>();
  private listeners = new Set<() => void>();
  private snapshot: Subscription[] = [];
  subscribe = (notify: () => void) => {
    this.listeners.add(notify);
    return () => {
      this.listeners.delete(notify);
    };
  };
  getItems = () => this.snapshot;
  apply(changes: Record<string, unknown>) {
    let changed = false;
    for (const [key, value] of Object.entries(changes)) {
      if (!key.startsWith("series:")) continue;
      const item = parseSubscription(value);
      if (item && "series:" + item.id === key) this.items.set(key, item);
      else this.items.delete(key);
      changed = true;
    }
    if (!changed) return;
    this.snapshot = [...this.items.values()];
    for (const notify of this.listeners) notify();
  }
}
export const seriesStore = new SeriesStore();

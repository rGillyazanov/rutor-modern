import { parseLaterEntry } from "@/core/later/parse-later-entry";
import type { LaterEntry } from "@/core/later/types/later-entry.types";

class LaterStore {
  private readonly entries = new Map<string, LaterEntry>();
  private readonly listeners = new Set<() => void>();
  private snapshot: readonly LaterEntry[] = [];

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getItems = () => this.snapshot;

  has(id: string): boolean {
    return this.entries.has(id);
  }

  apply(patch: Record<string, unknown>): void {
    let changed = false;
    for (const [key, value] of Object.entries(patch)) {
      if (!key.startsWith("later:")) continue;
      const id = key.slice(6);
      const entry = parseLaterEntry(value);
      if (entry?.id === id) {
        this.entries.set(id, entry);
      } else {
        this.entries.delete(id);
      }
      changed = true;
    }
    if (!changed) return;

    this.snapshot = Array.from(this.entries.values()).sort(
      (a, b) => b.savedAt - a.savedAt
    );
    for (const listener of this.listeners) listener();
  }

  async toggle(id: string, title: string): Promise<void> {
    const key = "later:" + id;
    if (this.has(id)) {
      await chrome.storage.local.remove(key);
    } else {
      await chrome.storage.local.set({
        [key]: { id, title: title.trim().slice(0, 1024), savedAt: Date.now() },
      });
    }
  }

  async merge(
    items: readonly LaterEntry[],
    settings: Record<string, unknown>
  ): Promise<void> {
    const changes = { ...settings };
    for (const item of items) {
      if (!this.has(item.id)) changes["later:" + item.id] = item;
    }
    await chrome.storage.local.set(changes);
  }
}

export const laterStore = new LaterStore();

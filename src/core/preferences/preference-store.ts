import { laterStore } from "@/core/later/later-store";
import { seriesStore } from "@/core/series/series-store";
import { accentColors } from "@/core/preferences/accent-colors";
import { defaultPreferences } from "@/core/preferences/default-preferences";
import type { Preferences } from "@/core/preferences/types/preferences.types";
import type { StorageChanges } from "@/core/preferences/types/storage-changes.types";

export class PreferenceStore {
  private values: Preferences = { ...defaultPreferences };
  private refresh?: () => void;
  private disconnected = false;

  get temporary(): boolean {
    return this.disconnected;
  }

  get current(): Readonly<Preferences> {
    return this.values;
  }

  // Never pass arbitrary storage keys or unsupported values to the UI.
  private apply(patch: Record<string, unknown>): boolean {
    const next = { ...this.values };
    let updated = false;

    for (const key of Object.keys(
      defaultPreferences
    ) as (keyof Preferences)[]) {
      if (!Object.hasOwn(patch, key)) {
        continue;
      }

      const value = patch[key] ?? defaultPreferences[key];

      if (
        typeof value !== typeof defaultPreferences[key] ||
        next[key] === value
      ) {
        continue;
      }

      if (key === "theme" && value !== "light" && value !== "dark") {
        continue;
      }

      if (key === "uiMode" && value !== "shadcn" && value !== "animate") {
        continue;
      }

      if (key === "view" && value !== "list" && value !== "cards") {
        continue;
      }

      if (key === "accent" && !Object.hasOwn(accentColors, String(value)))
        continue;

      Object.assign(next, { [key]: value });
      updated = true;
    }

    if (updated) {
      this.values = next;
    }

    return updated;
  }

  async load(): Promise<void> {
    const stored = await chrome.storage.local.get(null);
    this.apply(stored);
    laterStore.apply(stored);
    seriesStore.apply(stored);
  }

  watch(render: () => void): void {
    this.refresh = render;
    chrome.storage.onChanged.addListener((changes: StorageChanges, area) => {
      if (area !== "local") {
        return;
      }

      const patch = Object.fromEntries(
        Object.entries(changes).map(([key, change]) => [key, change.newValue])
      );

      laterStore.apply(patch);
      seriesStore.apply(patch);
      if (this.apply(patch)) {
        render();
      }
    });
  }

  async save(patch: Partial<Preferences>): Promise<void> {
    if (!this.disconnected) {
      try {
        if (chrome.runtime?.id) {
          await chrome.storage.local.set(patch);
          return;
        }
        this.disconnected = true;
      } catch (error) {
        if (!/Extension context invalidated/i.test(String(error))) {
          console.warn("Rutor Modern: настройки не сохранены", error);
          return;
        }
        this.disconnected = true;
      }
    }

    // Existing tabs keep a live UI after Chrome unloads the old extension.
    // Preserve unsent edits and apply changes in memory until the next navigation.
    this.apply(patch);
    this.refresh?.();
  }
}

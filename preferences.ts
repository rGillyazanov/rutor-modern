const defaults = {
  enabled: true,
  theme: "light",
  compact: true,
  view: "list",
  readNews: "",
  sidebar: true,
};

export type Preferences = typeof defaults;
type StorageChanges = Record<string, chrome.storage.StorageChange>;

export class PreferenceStore {
  private values: Preferences = { ...defaults };
  get current(): Readonly<Preferences> {
    return this.values;
  }

  // Never pass arbitrary storage keys or unsupported values to the UI.
  private apply(patch: Record<string, unknown>) {
    const next = { ...this.values };
    let updated = false;
    for (const key of Object.keys(defaults) as (keyof Preferences)[]) {
      if (!Object.hasOwn(patch, key)) continue;
      const value = patch[key] ?? defaults[key];
      if (typeof value !== typeof defaults[key] || next[key] === value)
        continue;
      if (key === "theme" && value !== "light" && value !== "dark") continue;
      if (key === "view" && value !== "list" && value !== "cards") continue;
      Object.assign(next, { [key]: value });
      updated = true;
    }
    if (updated) this.values = next;
    return updated;
  }
  async load() {
    this.apply(await chrome.storage.local.get(defaults));
  }
  watch(render: () => void) {
    chrome.storage.onChanged.addListener((changes: StorageChanges, area) => {
      if (area !== "local") return;
      const patch = Object.fromEntries(
        Object.entries(changes).map(([key, change]) => [key, change.newValue]),
      );
      if (this.apply(patch)) render();
    });
  }
  async save(patch: Partial<Preferences>) {
    try {
      await chrome.storage.local.set(patch);
    } catch (error) {
      console.warn("Rutor Modern: настройки не сохранены", error);
    }
  }
}

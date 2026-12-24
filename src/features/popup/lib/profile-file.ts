import { laterStore } from "@/core/later/later-store";
import { seriesStore } from "@/core/series/series-store";
import { parseSubscription } from "@/core/series/parse-subscription";
import { accentColors } from "@/core/preferences/accent-colors";
import { parseLaterEntry } from "@/core/later/parse-later-entry";
import type { LaterEntry } from "@/core/later/types/later-entry.types";
import type { Preferences } from "@/core/preferences/types/preferences.types";
import type { ExtensionProfile } from "@/features/popup/types/extension-profile.types";

function settingsFrom({
  theme,
  uiMode = "shadcn",
  accent = "graphite",
  view,
  enabled,
  compact,
  sidebar,
}: ExtensionProfile["settings"]) {
  if (
    !["light", "dark"].includes(theme) ||
    !["shadcn", "animate"].includes(uiMode) ||
    typeof accent !== "string" ||
    !Object.hasOwn(accentColors, accent) ||
    !["list", "cards"].includes(view) ||
    [enabled, compact, sidebar].some((value) => typeof value !== "boolean")
  ) {
    throw new Error("Некорректные настройки");
  }
  return { theme, uiMode, accent, view, enabled, compact, sidebar };
}

class ProfileFile {
  download(preferences: Preferences): void {
    const profile: ExtensionProfile = {
      app: "rutor-modern",
      version: 1,
      settings: settingsFrom(preferences),
      later: laterStore.getItems(),
      series: seriesStore.getItems(),
    };
    const blob = new Blob([JSON.stringify(profile)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "rutor-modern-profile.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async read(file: File): Promise<ExtensionProfile> {
    if (file.size > 12 * 1024 * 1024) throw new Error("Слишком большой файл");
    const profile = JSON.parse(await file.text());
    if (
      profile?.app !== "rutor-modern" ||
      profile.version !== 1 ||
      !Array.isArray(profile.later)
    )
      throw new Error("Неизвестный формат профиля");

    const entries = new Map<string, LaterEntry>();
    for (const value of profile.later) {
      const entry = parseLaterEntry(value);
      if (!entry) throw new Error("Некорректная раздача");
      entries.set(entry.id, entry);
    }
    return {
      app: "rutor-modern",
      version: 1,
      settings: settingsFrom(profile.settings),
      later: Array.from(entries.values()),
      series: (profile.series ?? []).map((value: unknown) => {
        const item = parseSubscription(value);
        if (!item) throw new Error("Некорректная подписка");
        return item;
      }),
    };
  }
}

export const profileFile = new ProfileFile();

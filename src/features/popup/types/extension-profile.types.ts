import type { LaterEntry } from "@/core/later/types/later-entry.types";
import type { Subscription } from "@/core/series/types/subscription.types";
import type { Preferences } from "@/core/preferences/types/preferences.types";

export type ExtensionProfile = {
  app: "rutor-modern";
  version: 1;
  settings: Omit<Preferences, "readNews">;
  later: readonly LaterEntry[];
  series: readonly Subscription[];
};

import { settingsStore } from "@/core/preferences/settings-store";
import type { Preferences } from "@/core/preferences/types/preferences.types";

export const savePreferences = (patch: Partial<Preferences>) =>
  settingsStore.save(patch);

import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import type { Preferences } from "@/core/preferences/types/preferences.types";

export type AppProps = {
  preferences: Preferences;
  host: HTMLDivElement;
  page: TrackerPage;
};

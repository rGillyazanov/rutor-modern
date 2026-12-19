import type React from "react";

import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import type { Preferences } from "@/core/preferences/types/preferences.types";

export type HeaderProps = {
  page: TrackerPage;
  preferences: Preferences;
  isSignedIn: boolean;
  setNewsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  newsOpen: boolean;
};

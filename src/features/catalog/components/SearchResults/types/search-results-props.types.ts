import type { TrackerPage } from "@/core/models/types/tracker-page.types";

export type SearchResultsProps = {
  page: TrackerPage;
  view: string;
  compact: boolean;
  save: (patch: { view: string }) => void;
};

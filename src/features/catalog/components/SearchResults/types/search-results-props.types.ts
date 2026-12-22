import type { TrackerPage } from "@/core/models/types/tracker-page.types";

export type SearchResultsProps = {
  page: TrackerPage;
  compact: boolean;
  save: (patch: { compact: boolean }) => void;
};

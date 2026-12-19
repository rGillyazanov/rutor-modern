import type { TrackerPage } from "@/core/models/types/tracker-page.types";

export type SearchToolbarProps = {
  page: TrackerPage;
  hasFilters: boolean;
  count: number;
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
  view: string;
  save: (value: { view: string }) => void;
};

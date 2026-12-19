import type { defaultFilters } from "@/core/listing/contents/default-filters";
import type { defaultSort } from "@/core/listing/contents/default-sort";
import type { TrackerPage } from "@/core/models/types/tracker-page.types";

export type LocalFiltersProps = {
  groups: TrackerPage["groups"];
  filter: typeof defaultFilters;
  setFilter: (value: typeof defaultFilters) => void;
  sort: typeof defaultSort;
  setSort: (value: typeof defaultSort) => void;
  reset: () => void;
  count: number;
  mode?: string;
};

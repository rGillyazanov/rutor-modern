import type { defaultFilters } from "@/core/listing/contents/default-filters";
import type { defaultSort } from "@/core/listing/contents/default-sort";

export type ListingState = {
  filter: typeof defaultFilters;
  sort: typeof defaultSort;
};

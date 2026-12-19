import type { MediaFilter } from "@/core/listing/types/media-filter.types";
export const defaultFilters: MediaFilter & {
  kind: string;
  alive: boolean;
  text: string;
} = {
  kind: "",
  alive: false,
  text: "",
};

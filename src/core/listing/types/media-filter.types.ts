import type { facets } from "@/core/listing/contents/facets";
export type MediaFilter = Partial<Record<(typeof facets)[number][0], string>>;

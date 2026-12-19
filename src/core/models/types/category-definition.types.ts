import type { categoryPresentation } from "@/core/contents/category-presentation";

export type CategoryDefinition = [
  id: number,
  slug: string,
  label: string,
  kind: keyof typeof categoryPresentation,
];

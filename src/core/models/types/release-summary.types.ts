import type { categoryPresentation } from "@/core/contents/category-presentation";

export type ReleaseSummary = {
  type: keyof typeof categoryPresentation;
  title: string;
  year?: string;
  badges: string[];
  detail: string;
};

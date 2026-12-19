import { categories } from "@/core/contents/categories";
import type { CategoryDefinition } from "@/core/models/types/category-definition.types";

export function findCategory(path: string): CategoryDefinition | undefined {
  const categoryId = Number(
    path?.match(/^\/(?:tag|(?:browse|search)\/\d+)\/(\d+)/)?.[1]
  );

  return categories.find(
    ([id, slug]) => id === categoryId || path === "/" + slug
  );
}

import type { CatalogItem } from "@/core/models/types/catalog-item.types";
import type { CategoryDefinition } from "@/core/models/types/category-definition.types";

export type Catalog = {
  rows: {
    id: number;
    label: string;
    kind: CategoryDefinition[3];
    href: string;
    items: CatalogItem[];
  }[];
  extra: {
    label: string;
    items: CatalogItem[];
  }[];
};

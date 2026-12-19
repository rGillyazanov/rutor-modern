import { categories } from "@/core/contents/categories";

export const categoryOptions = [
  {
    value: "0",
    label: "Все категории",
  },
  ...categories.map(([id, , label]) => ({
    value: String(id),
    label,
  })),
];

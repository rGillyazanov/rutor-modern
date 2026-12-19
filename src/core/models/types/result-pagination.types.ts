import type { ResultPage } from "@/core/models/types/result-page.types";

export type ResultPagination = {
  pages: ResultPage[];
  total?: number;
};

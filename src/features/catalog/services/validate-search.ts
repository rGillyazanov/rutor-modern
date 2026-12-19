import type { SearchOptions } from "@/features/catalog/types/search-options.types";

export function validateSearch(options: SearchOptions): string {
  if (options.search && options.query.trim().length < 3) {
    return "Введите хотя бы 3 символа";
  }

  if (
    !options.search &&
    options.start &&
    options.end &&
    options.start > options.end
  ) {
    return "Дата начала должна быть не позже даты окончания";
  }

  return "";
}

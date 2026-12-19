import { formatSearchDate } from "@/features/catalog/services/format-search-date";
import type { SearchOptions } from "@/features/catalog/types/search-options.types";

export function buildSearchUrl(options: SearchOptions): string {
  const { category, method, scope, user, start, end } = options;
  const order = Number(options.sort) + Number(options.dir);

  if (options.search) {
    const query = encodeURIComponent(
      options.query.trim().replaceAll("&", "AND")
    );
    const flags = `${method}${scope}0`;

    return `/search/0/${category}/${flags}/${order}/${query}`;
  }

  const dates =
    start || end ? `;${formatSearchDate(start)};${formatSearchDate(end)}` : "";

  return `/browse/0/${category}/${user}/${order}${dates}`;
}

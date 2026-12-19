import type { SearchOptions } from "@/features/catalog/types/search-options.types";
import type { SearchSource } from "@/features/catalog/types/search-source.types";
import { parseSearchDate } from "@/features/catalog/services/parse-search-date";

export function readSearchOptions(page: SearchSource): SearchOptions {
  const readField = (id: string): string | undefined =>
    page.filter?.querySelector<HTMLInputElement>("#" + id)?.value;

  const segments = page.path.split("/");
  const search = page.search != null;
  const searchFlags =
    segments[1] === "search" && segments.length >= 7 ? segments[4] : null;
  const [sort, start, end] = (
    searchFlags || segments[1] === "browse" ? segments[5] || "" : ""
  ).split(";");
  const index = Number(sort || readField("sort_id") || 0);

  return {
    search,
    query: page.search || "",
    category: String(page.category?.[0] || readField("category_id") || 0),
    method: searchFlags?.[0] || readField("search_method") || "0",
    scope:
      searchFlags?.[1] ||
      (segments[1] === "tag" ? "1" : readField("search_in")) ||
      "0",
    sort: String(index - (index % 2)),
    dir: sort
      ? String(index % 2)
      : page.filter?.querySelector<HTMLInputElement>("[name=s_ad]:checked")
          ?.value || "0",
    user:
      segments[1] === "browse" && /^\d+$/.test(segments[4]) ? segments[4] : "0",
    start: parseSearchDate(start || readField("datepicker1")),
    end: parseSearchDate(end || readField("datepicker2")),
  };
}

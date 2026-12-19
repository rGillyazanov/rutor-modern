import { categoryPresentation } from "@/core/contents/category-presentation";
import { columnHeadings } from "@/core/listing/contents/column-headings";
import { defaultSort } from "@/core/listing/contents/default-sort";
import type { ListingState } from "@/core/listing/types/listing-state.types";

import { facets } from "@/core/listing/contents/facets";

const keys = {
  text: "rm_text",
  kind: "rm_kind",
  alive: "rm_alive",
  sort: "rm_sort",
  direction: "rm_dir",
};

const localKeys = new Set([
  ...Object.values(keys),
  ...facets.map(([key]) => "rm_" + key),
]);

function isSiteParameter(pair: string): boolean {
  const [name] = new URLSearchParams(pair).keys();
  return Boolean(pair) && !localKeys.has(name);
}

export class ListingQuery {
  private readonly encoded: string;

  constructor({ filter, sort }: ListingState) {
    const params = new URLSearchParams();

    if (filter.text) params.set(keys.text, filter.text);
    if (filter.kind) params.set(keys.kind, filter.kind);
    if (filter.alive) params.set(keys.alive, "1");

    for (const [key] of facets)
      if (filter[key]) params.set("rm_" + key, filter[key]);
    if (sort.key) {
      params.set(keys.sort, sort.key);
      params.set(keys.direction, sort.dir === 1 ? "asc" : "desc");
    }

    this.encoded = params.toString();
  }

  static read(search: string): ListingState {
    const params = new URLSearchParams(search);
    const kind = params.get(keys.kind);
    const key = params.get(keys.sort);
    const direction = params.get(keys.direction);
    const ascending =
      direction === "asc" || (direction !== "desc" && key === "name");

    return {
      filter: {
        ...Object.fromEntries(
          facets
            .map(([field]) => [field, params.get("rm_" + field)])
            .filter(([, v]) => v && v.length <= 48)
        ),
        text: params.get(keys.text) ?? "",
        kind: Object.hasOwn(categoryPresentation, kind) ? kind : "",
        alive: params.get(keys.alive) === "1",
      },
      sort: columnHeadings.some(([column]) => column === key)
        ? { key, dir: ascending ? 1 : -1 }
        : defaultSort,
    };
  }

  href(href: string): string {
    const url = new URL(href);

    // Keep Rutor's flags, repeated arguments and original escaping intact.
    const original = url.search.slice(1).split("&").filter(isSiteParameter);

    url.search = [...original, this.encoded].filter(Boolean).join("&");
    return url.href;
  }
}

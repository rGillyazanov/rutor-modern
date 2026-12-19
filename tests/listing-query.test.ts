import { expect, it } from "vitest";

import { defaultFilters } from "@/core/listing/contents/default-filters";
import { defaultSort } from "@/core/listing/contents/default-sort";
import { ListingQuery } from "@/core/listing/services/listing-query";

it("round-trips local filters without rewriting server arguments or fragments", () => {
  const href = "https://rutor.info/top?flag&tag=a%20b&tag=2#list";
  const state = {
    filter: { text: "Ёж + C++ & / # 🦊", kind: "audio", alive: true },
    sort: { key: "name", dir: -1 },
  };
  const query = new ListingQuery(state);
  const filtered = query.href(href);

  expect(ListingQuery.read(new URL(filtered).search)).toEqual(state);
  expect(query.href(filtered)).toBe(filtered);
  expect(
    new ListingQuery({ filter: defaultFilters, sort: defaultSort }).href(
      filtered
    )
  ).toBe(href);
});

it("ignores unsupported types and sort keys and uses column defaults", () => {
  expect(
    ListingQuery.read(
      "?rm_kind=constructor&rm_sort=__proto__&rm_alive=false&rm_dir=asc"
    )
  ).toEqual({
    filter: defaultFilters,
    sort: defaultSort,
  });
  expect(ListingQuery.read("?rm_sort=name").sort.dir).toBe(1);
  expect(ListingQuery.read("?rm_sort=bytes&rm_dir=unknown").sort.dir).toBe(-1);
});

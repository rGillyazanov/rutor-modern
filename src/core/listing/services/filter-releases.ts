import type { defaultFilters } from "@/core/listing/contents/default-filters";
import { facets } from "@/core/listing/contents/facets";
import { mediaTags } from "@/core/listing/services/media-tags";
import type { defaultSort } from "@/core/listing/contents/default-sort";
import { titleCollator } from "@/core/listing/contents/title-collator";

export function filterReleases<
  R extends {
    name: string;
    type: string;
    seeds: number;
  },
  G extends { rows: R[] },
>(groups: G[], filter: typeof defaultFilters, sort: typeof defaultSort): G[] {
  const searchTerm = filter.text.trim().toLocaleLowerCase("ru");

  const active = facets.filter(([key]) => filter[key]);
  if (
    !active.length &&
    !searchTerm &&
    !filter.kind &&
    !filter.alive &&
    !sort.key
  ) {
    return groups;
  }

  return groups
    .map((group) => {
      const rows = group.rows.filter(
        (release) =>
          (!filter.alive || release.seeds > 0) &&
          (!filter.kind || release.type === filter.kind) &&
          active.every(([key]) =>
            mediaTags(release)[key].includes(filter[key])
          ) &&
          (!searchTerm ||
            release.name.toLocaleLowerCase("ru").includes(searchTerm))
      );

      if (sort.key) {
        rows.sort(
          (left, right) =>
            sort.dir *
            (sort.key === "name"
              ? titleCollator.compare(left.name, right.name)
              : Number(Reflect.get(left, sort.key)) -
                Number(Reflect.get(right, sort.key)))
        );
      }

      return {
        ...group,
        rows,
      };
    })
    .filter((group) => group.rows.length);
}

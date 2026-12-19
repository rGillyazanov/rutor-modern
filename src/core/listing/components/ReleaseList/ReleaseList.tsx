import { memo, useMemo } from "react";
import type { JSX } from "react";

import { ReleaseGroup } from "@/core/listing/components/ReleaseGroup";
import { defaultFilters } from "@/core/listing/contents/default-filters";
import { useListingQuery } from "@/core/listing/hooks/use-listing-query";
import { filterReleases } from "@/core/listing/services/filter-releases";
import type { ReleaseListProps } from "@/core/listing/types/release-list-props.types";

export const ReleaseList = memo(function ReleaseList({
  rows,
  label,
  card = false,
  compact = false,
}: ReleaseListProps): JSX.Element {
  const { sort, setSort } = useListingQuery();
  const ordered = useMemo(
    () =>
      sort.key
        ? filterReleases([{ rows }], defaultFilters, sort)[0].rows
        : rows,
    [rows, sort]
  );

  return (
    <ReleaseGroup
      rows={ordered}
      label={label}
      sort={sort}
      setSort={setSort}
      card={card}
      compact={compact}
    />
  );
});

import { memo, useMemo, useState } from "react";
import type { JSX } from "react";

import { ReleaseGroup } from "@/core/listing/components/ReleaseGroup";
import { defaultFilters } from "@/core/listing/contents/default-filters";
import { defaultSort } from "@/core/listing/contents/default-sort";
import { filterReleases } from "@/core/listing/services/filter-releases";
import type { ReleaseListProps } from "@/core/listing/types/release-list-props.types";

export const ReleaseList = memo(function ReleaseList({
  rows,
  label,
  card = false,
  compact = false,
}: ReleaseListProps): JSX.Element {
  const [sort, setSort] = useState(defaultSort);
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

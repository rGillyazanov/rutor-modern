import { memo } from "react";
import type { JSX } from "react";

import { ReleaseColumns } from "@/core/listing/components/ReleaseColumns";
import { ReleaseEntry } from "@/core/listing/components/ReleaseEntry";
import { VirtualReleaseList } from "@/core/listing/components/VirtualReleaseList";
import type { ReleaseGroupProps } from "@/core/listing/types/release-group-props.types";
import { cn } from "@/shared/lib/cn";
import { Table, TableBody } from "@/shared/ui/table";

export const ReleaseGroup = memo(function ReleaseGroup({
  rows,
  label,
  sort,
  setSort,
  compact,
}: ReleaseGroupProps): JSX.Element {
  const isLarge = rows.length > 40;
  const entries = isLarge ? (
    <VirtualReleaseList
      rows={rows}
      compact={compact}
    />
  ) : (
    rows.map((release, rowIndex) => (
      <ReleaseEntry
        release={release}
        index={rowIndex}
        key={release.url}
      />
    ))
  );

  return (
    <div className={cn("listing", compact && "compact")}>
      <Table
        aria-label={label}
        aria-rowcount={rows.length + 1}
      >
        <ReleaseColumns
          sort={sort}
          setSort={setSort}
        />
        {isLarge ? entries : <TableBody>{entries}</TableBody>}
      </Table>
    </div>
  );
});

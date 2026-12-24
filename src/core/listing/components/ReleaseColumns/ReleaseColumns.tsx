import { ArrowDown, ArrowUp } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { ReleaseColumnsProps } from "@/core/listing/components/ReleaseColumns/types/release-columns-props.types";
import { columnHeadings } from "@/core/listing/contents/column-headings";
import { Button } from "@/shared/ui/button";
import { TableHead, TableHeader, TableRow } from "@/shared/ui/table";

export function ReleaseColumns({
  sort,
  setSort,
}: ReleaseColumnsProps): JSX.Element {
  return (
    <TableHeader>
      <TableRow>
        {columnHeadings.map(([key, label]) => (
          <TableHead
            className={key}
            key={key}
            scope="col"
            aria-sort={
              sort.key === key
                ? sort.dir > 0
                  ? "ascending"
                  : "descending"
                : undefined
            }
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setSort({
                  key,
                  dir: sort.key === key ? -sort.dir : key === "name" ? 1 : -1,
                })
              }
            >
              {label}
              {sort.key === key &&
                (sort.dir > 0 ? (
                  <ArrowUp data-icon="inline-end" />
                ) : (
                  <ArrowDown data-icon="inline-end" />
                ))}
            </Button>
          </TableHead>
        ))}
        <TableHead scope="col">Действия</TableHead>
      </TableRow>
    </TableHeader>
  );
}

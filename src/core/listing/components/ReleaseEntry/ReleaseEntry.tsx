import { memo } from "react";
import type { JSX } from "react";

import { PeerCount } from "@/core/listing/components/PeerCount";
import { ReleaseActions } from "@/core/listing/components/ReleaseActions";
import type { ReleaseEntryProps } from "@/core/listing/components/ReleaseEntry/types/release-entry-props.types";
import { ReleaseTitle } from "@/core/listing/components/ReleaseTitle";
import { DateStamp } from "@/shared/components/DateStamp";
import { Card, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import { TableCell, TableRow } from "@/shared/ui/table";

export const ReleaseEntry = memo(function ReleaseEntry({
  release,
  card,
  index,
}: ReleaseEntryProps): JSX.Element {
  if (card) {
    return (
      <Card
        size="sm"
        className="entry-card ring-0"
      >
        <CardHeader>
          <CardTitle>
            <ReleaseTitle release={release} />
          </CardTitle>
        </CardHeader>
        <CardFooter className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>{release.size}</span>
          <PeerCount
            release={release}
            up
          />
          <PeerCount release={release} />
          <span className="caption">
            <DateStamp value={release.date} />
          </span>
          <div className="ms-auto">
            <ReleaseActions release={release} />
          </div>
        </CardFooter>
      </Card>
    );
  }

  return (
    <TableRow aria-rowindex={index + 2}>
      <TableCell>
        <ReleaseTitle release={release} />
      </TableCell>
      <TableCell>{release.size}</TableCell>
      <TableCell>
        <PeerCount
          release={release}
          up
        />
      </TableCell>
      <TableCell>
        <PeerCount release={release} />
      </TableCell>
      <TableCell className="caption">
        <DateStamp value={release.date} />
      </TableCell>
      <TableCell>
        <ReleaseActions release={release} />
      </TableCell>
    </TableRow>
  );
});

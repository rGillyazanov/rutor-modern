import { memo } from "react";
import type { JSX } from "react";

import { PeerCount } from "@/core/listing/components/PeerCount";
import { ReleaseActions } from "@/core/listing/components/ReleaseActions";
import type { ReleaseEntryProps } from "@/core/listing/components/ReleaseEntry/types/release-entry-props.types";
import { ReleaseTitle } from "@/core/listing/components/ReleaseTitle";
import { DateStamp } from "@/shared/components/DateStamp";
import { TableCell, TableRow } from "@/shared/ui/table";

export const ReleaseEntry = memo(function ReleaseEntry({
  release,
  index,
}: ReleaseEntryProps): JSX.Element {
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

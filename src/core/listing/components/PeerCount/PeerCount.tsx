import { ArrowDown, ArrowUp } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { PeerCountProps } from "@/core/listing/components/PeerCount/types/peer-count-props.types";
import { Badge } from "@/shared/ui/badge";

export function PeerCount({
  release,
  up = false,
}: PeerCountProps): JSX.Element {
  return (
    <Badge
      variant="secondary"
      className={up ? "seeds" : "leeches"}
      aria-label={
        (up ? "Сиды " : "Личи ") + (up ? release.seeds : release.leeches)
      }
    >
      {up ? <ArrowUp /> : <ArrowDown />}
      {up ? release.seeds : release.leeches}
    </Badge>
  );
}

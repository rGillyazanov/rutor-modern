import type { JSX } from "react";

import type { HintProps } from "@/shared/components/Hint/types/hint-props.types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

export function Hint({
  label,
  children,
  side = "top",
}: HintProps): JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent
        role="tooltip"
        side={side}
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

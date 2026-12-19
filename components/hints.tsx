import { Tooltip, TooltipTrigger, TooltipContent } from "./ui/tooltip";
import { parseStamp } from "../dates";
export function Hint({
  label,
  children,
  side = "top",
}: {
  label: string;
  children: React.ReactElement;
  side?: "top" | "bottom" | "left" | "right";
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent role="tooltip" side={side}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
export function Stamp({ value }: { value: string }) {
  const stamp = parseStamp(value);
  if (!stamp) return value;
  return (
    <Hint label={stamp.full}>
      <time className="stamp" dateTime={stamp.iso}>
        {stamp.label}
      </time>
    </Hint>
  );
}

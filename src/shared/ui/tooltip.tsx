import * as Classic from "@/shared/ui/classic/tooltip";
import * as Animated from "@/shared/ui/animated/tooltip";
import { modeComponent } from "@/shared/ui/mode";
export const Tooltip = modeComponent(Classic.Tooltip, Animated.Tooltip);
export const TooltipTrigger = modeComponent(Classic.TooltipTrigger, Animated.TooltipTrigger);
export const TooltipContent = modeComponent(Classic.TooltipContent, Animated.TooltipContent);
export function TooltipProvider({ children, ...props }: Parameters<typeof Classic.TooltipProvider>[0]) {
  return (
    <Classic.TooltipProvider {...props}>
      <Animated.TooltipProvider {...props}>{children}</Animated.TooltipProvider>
    </Classic.TooltipProvider>
  );
}

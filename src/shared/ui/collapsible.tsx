import * as Classic from "@/shared/ui/classic/collapsible";
import * as Animated from "@/shared/ui/animated/collapsible";
import { modeComponent } from "@/shared/ui/mode";
export const Collapsible = modeComponent(Classic.Collapsible, Animated.Collapsible);
export const CollapsibleTrigger = modeComponent(Classic.CollapsibleTrigger, Animated.CollapsibleTrigger);
export const CollapsibleContent = modeComponent(Classic.CollapsibleContent, Animated.CollapsibleContent);

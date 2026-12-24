import * as Classic from "@/shared/ui/classic/toggle-group";
import * as Animated from "@/shared/ui/animated/toggle-group";
import { modeComponent } from "@/shared/ui/mode";
export const ToggleGroup = modeComponent(Classic.ToggleGroup, Animated.ToggleGroup);
export const ToggleGroupItem = modeComponent(Classic.ToggleGroupItem, Animated.ToggleGroupItem);

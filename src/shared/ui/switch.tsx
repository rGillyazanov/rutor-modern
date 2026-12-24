import * as Classic from "@/shared/ui/classic/switch";
import * as Animated from "@/shared/ui/animated/switch";
import { modeComponent } from "@/shared/ui/mode";
export const Switch = modeComponent(Classic.Switch, Animated.Switch);

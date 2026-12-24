import * as Classic from "@/shared/ui/classic/toggle";
import * as Animated from "@/shared/ui/animated/toggle";
import { modeComponent } from "@/shared/ui/mode";
export const Toggle = modeComponent(Classic.Toggle, Animated.Toggle);
export { toggleVariants } from "@/shared/ui/classic/toggle";

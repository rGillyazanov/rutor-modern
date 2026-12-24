import * as Classic from "@/shared/ui/classic/tabs";
import * as Animated from "@/shared/ui/animated/tabs";
import { modeComponent } from "@/shared/ui/mode";
export const Tabs = modeComponent(Classic.Tabs, Animated.Tabs);
export const TabsList = modeComponent(Classic.TabsList, Animated.TabsList);
export const TabsTrigger = modeComponent(Classic.TabsTrigger, Animated.TabsTrigger);
export const TabsContent = modeComponent(Classic.TabsContent, Animated.TabsContent);
export { tabsListVariants } from "@/shared/ui/classic/tabs";

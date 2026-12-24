import * as Classic from "@/shared/ui/classic/accordion";
import * as Animated from "@/shared/ui/animated/accordion";
import { modeComponent } from "@/shared/ui/mode";
export const Accordion = modeComponent(Classic.Accordion, Animated.Accordion);
export const AccordionItem = modeComponent(Classic.AccordionItem, Animated.AccordionItem);
export const AccordionTrigger = modeComponent(Classic.AccordionTrigger, Animated.AccordionTrigger);
export const AccordionContent = modeComponent(Classic.AccordionContent, Animated.AccordionContent);

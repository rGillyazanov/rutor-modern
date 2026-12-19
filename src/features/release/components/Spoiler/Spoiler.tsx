import type { JSX } from "react";

import type { SpoilerProps } from "@/features/release/components/Spoiler/types/spoiler-props.types";
import { SpoilerBody } from "@/features/release/components/SpoilerBody";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";

export function Spoiler({ label, raw }: SpoilerProps): JSX.Element {
  return (
    <Accordion className="spoiler">
      <AccordionItem value="body">
        <AccordionTrigger>{label.replace(/:$/, "")}</AccordionTrigger>
        <AccordionContent>
          <SpoilerBody
            nestedSpoiler={Spoiler}
            raw={raw}
            label={label}
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

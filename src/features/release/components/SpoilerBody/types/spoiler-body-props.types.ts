import type { ComponentType } from "react";

import type { SpoilerProps } from "@/features/release/components/Spoiler/types/spoiler-props.types";

export type SpoilerBodyProps = SpoilerProps & {
  nestedSpoiler: ComponentType<SpoilerProps>;
};

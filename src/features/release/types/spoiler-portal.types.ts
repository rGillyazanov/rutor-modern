import type { SpoilerProps } from "@/features/release/components/Spoiler/types/spoiler-props.types";

export type SpoilerPortal = SpoilerProps & {
  wrap: Element;
  mount: HTMLDivElement;
  root: ShadowRoot;
};

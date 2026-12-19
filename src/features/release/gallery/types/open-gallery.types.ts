import type { Picture } from "@/core/media/types/picture.types";

export type OpenGallery = (
  items: Picture[],
  index: number,
  title: string,
  origin?: HTMLElement
) => void;

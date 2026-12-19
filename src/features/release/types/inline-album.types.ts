import type { Picture } from "@/core/media/types/picture.types";

export type InlineAlbum = {
  positions: Map<Element, number>;
  items: Picture[];
};

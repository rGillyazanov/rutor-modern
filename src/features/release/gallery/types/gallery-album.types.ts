import type { Picture } from "@/core/media/types/picture.types";

export type GalleryAlbum = {
  items: Picture[];
  index: number;
  title: string;
  origin?: HTMLElement;
};

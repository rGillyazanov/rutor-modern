import type { Picture } from "@/core/media/types/picture.types";

export type GallerySlideProps = {
  item: Picture;
  index: number;
  active: boolean;
  onReady: (index: number, src: string) => void;
};

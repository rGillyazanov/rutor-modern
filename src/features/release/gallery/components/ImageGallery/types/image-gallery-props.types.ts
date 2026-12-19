import type { GalleryAlbum } from "@/features/release/gallery/types/gallery-album.types";

export type ImageGalleryProps = GalleryAlbum & { close: () => void };

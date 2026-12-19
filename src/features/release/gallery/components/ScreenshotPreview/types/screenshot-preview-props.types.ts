import type { GalleryAlbum } from "@/features/release/gallery/types/gallery-album.types";

export type ScreenshotPreviewProps = Pick<GalleryAlbum, "items" | "index">;

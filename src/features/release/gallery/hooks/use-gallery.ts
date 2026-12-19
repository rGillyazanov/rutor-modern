import type { OpenGallery } from "@/features/release/gallery/types/open-gallery.types";
import { useContext } from "react";

import { GalleryContext } from "@/features/release/gallery/context/gallery-context";

export const useGallery = (): OpenGallery => useContext(GalleryContext);

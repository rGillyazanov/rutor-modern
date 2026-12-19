import { createContext } from "react";

import type { OpenGallery } from "@/features/release/gallery/types/open-gallery.types";

export const GalleryContext = createContext<OpenGallery>(null);

import { useCallback, useState } from "react";
import type { JSX } from "react";

import { ImageGallery } from "@/features/release/gallery/components/ImageGallery";
import { GalleryContext } from "@/features/release/gallery/context/gallery-context";
import type { GalleryProviderProps } from "@/features/release/gallery/providers/GalleryProvider/types/gallery-provider-props.types";
import type { GalleryAlbum } from "@/features/release/gallery/types/gallery-album.types";
import type { OpenGallery } from "@/features/release/gallery/types/open-gallery.types";

export function GalleryProvider({
  children,
}: GalleryProviderProps): JSX.Element {
  const [album, setAlbum] = useState<GalleryAlbum>(null);
  const open = useCallback<OpenGallery>(
    (items, index = 0, title = "Скриншоты", origin) => {
      if (items[index]) {
        setAlbum({
          items,
          index,
          title,
          origin,
        });
      }
    },
    []
  );

  return (
    <GalleryContext.Provider value={open}>
      {children}
      {album && (
        <ImageGallery
          {...album}
          close={() => {
            setAlbum(null);
            requestAnimationFrame(() =>
              album.origin?.focus({ preventScroll: true })
            );
          }}
        />
      )}
    </GalleryContext.Provider>
  );
}

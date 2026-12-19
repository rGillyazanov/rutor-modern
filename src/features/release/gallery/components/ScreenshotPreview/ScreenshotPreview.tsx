import { ImageOff, Maximize2 } from "lucide-react";
import { useState } from "react";
import type { JSX } from "react";

import type { ScreenshotPreviewProps } from "@/features/release/gallery/components/ScreenshotPreview/types/screenshot-preview-props.types";
import { useGallery } from "@/features/release/gallery/hooks/use-gallery";
import { Button } from "@/shared/ui/button";

export function ScreenshotPreview({
  items,
  index,
}: ScreenshotPreviewProps): JSX.Element {
  const open = useGallery();
  const [failed, setFailed] = useState(false);

  return (
    <Button
      variant="ghost"
      className="shot"
      aria-label={"Открыть скриншот " + (index + 1)}
      onClick={(event) => open(items, index, "Скриншоты", event.currentTarget)}
    >
      {failed ? (
        <ImageOff />
      ) : (
        <img
          alt=""
          loading="lazy"
          src={items[index].thumb}
          onError={() => setFailed(true)}
        />
      )}
      <Maximize2 className="maximize" />
    </Button>
  );
}

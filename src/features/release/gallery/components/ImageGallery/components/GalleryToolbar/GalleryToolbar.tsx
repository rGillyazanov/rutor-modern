import { ArrowUpRight } from "lucide-react";
import { X } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { GalleryToolbarProps } from "@/features/release/gallery/components/ImageGallery/components/GalleryToolbar/types/gallery-toolbar-props.types";
import { Hint } from "@/shared/components/Hint";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/shared/ui/dialog";

export function GalleryToolbar({
  title,
  active,
  total,
  originalUrl,
}: GalleryToolbarProps): JSX.Element {
  return (
    <div className="gallery-bar">
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription
        className={total > 1 ? "" : "sr-only"}
        aria-live="polite"
      >
        <Badge
          variant="outline"
          className="slide-count"
        >
          {active + 1} из {total}
        </Badge>
      </DialogDescription>
      <Button
        nativeButton={false}
        render={
          <a
            href={originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-rm-original=""
          />
        }
        variant="ghost"
        size="sm"
        className="original"
        aria-label="Открыть оригинал"
      >
        <span>Открыть оригинал</span>
        <ArrowUpRight />
      </Button>
      <Hint
        side="bottom"
        label="Закрыть · Esc"
      >
        <DialogClose
          render={
            <Button
              size="icon"
              variant="ghost"
              aria-label="Закрыть галерею"
            />
          }
        >
          <X />
        </DialogClose>
      </Hint>
    </div>
  );
}

import { ImageOff, Maximize2 } from "lucide-react";
import { useState } from "react";
import type { JSX } from "react";

import { resolveImage } from "@/core/media/resolve-image";
import type { ReleasePosterProps } from "@/features/release/gallery/components/ReleasePoster/types/release-poster-props.types";
import { useGallery } from "@/features/release/gallery/hooks/use-gallery";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";

export function ReleasePoster({
  src,
  href,
}: ReleasePosterProps): JSX.Element | null {
  const [state, setState] = useState("loading");
  const open = useGallery();
  const item = resolveImage(src, href);

  if (!item) {
    return null;
  }

  return (
    <Button
      variant="ghost"
      className={"poster poster-" + state}
      aria-label="Открыть постер"
      aria-busy={state === "loading"}
      onClick={(event) => open([item], 0, "Постер", event.currentTarget)}
    >
      {state === "loading" && <Skeleton className="poster-placeholder" />}
      {state === "error" ? (
        <span>
          <ImageOff />
          Постер недоступен
        </span>
      ) : (
        <img
          src={src}
          alt="Постер"
          fetchPriority="high"
          decoding="async"
          onLoad={() => setState("ready")}
          onError={() => setState("error")}
        />
      )}
      <Maximize2 className="maximize" />
    </Button>
  );
}

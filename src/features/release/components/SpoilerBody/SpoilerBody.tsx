import { useMemo } from "react";
import type { JSX } from "react";

import { isScreenshot } from "@/core/media/is-screenshot";
import { resolveImage } from "@/core/media/resolve-image";
import { MediaReport } from "@/features/release/components/MediaReport";
import type { SpoilerBodyProps } from "@/features/release/components/SpoilerBody/types/spoiler-body-props.types";
import { ScreenshotPreview } from "@/features/release/gallery/components/ScreenshotPreview";
import { compactProse } from "@/features/release/lib/compact-prose";
import { parseSpoilerBody } from "@/features/release/lib/parse-spoiler-body";
import { readMediaReport } from "@/features/release/lib/read-media-report";
import { renderSpoilerContent } from "@/features/release/lib/render-spoiler-content";
import type { InlineAlbum } from "@/features/release/types/inline-album.types";

export function SpoilerBody({
  raw,
  label,
  nestedSpoiler,
}: SpoilerBodyProps): JSX.Element {
  const report = useMemo(() => readMediaReport(raw), [raw]);

  if (
    /media\s*info|медиаинфо|bdinfo/i.test(label) ||
    report.groups.some(
      (group) => group.fields.filter(([field]) => field).length >= 5
    )
  ) {
    return <MediaReport report={report} />;
  }

  const fragment = parseSpoilerBody(raw);

  compactProse(fragment);

  const screenshots =
    /скрин|кадр|screenshot|постер|сравнени|фотограф|обложк/i.test(label);
  const album: InlineAlbum = {
    positions: new Map(),
    items: [],
  };

  for (const image of fragment.querySelectorAll<HTMLImageElement>("img[src]")) {
    if (image.closest(".hidewrap") || (!screenshots && !isScreenshot(image))) {
      continue;
    }

    const link = image.closest("a");
    const item = resolveImage(
      image.getAttribute("src"),
      link?.getAttribute("href")
    );

    if (!item) {
      continue;
    }

    album.positions.set(link || image, album.items.length);
    album.items.push(item);
  }

  const hasOnlyImages = album.items.length && !fragment.textContent.trim();

  if (hasOnlyImages) {
    return (
      <div className="screen-grid">
        {album.items.map((_, index) => (
          <ScreenshotPreview
            key={index}
            items={album.items}
            index={index}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="spoiler-prose">
      {renderSpoilerContent(fragment, album, nestedSpoiler)}
    </div>
  );
}

import type { Picture } from "@/core/media/types/picture.types";
import { ImageResolver } from "@/core/media/image-resolver";
import { normalizeImageUrl } from "@/core/media/normalize-image-url";

export function resolveImage(src: string, href?: string): Picture | undefined {
  const thumb = normalizeImageUrl(src);

  if (!thumb) {
    return;
  }

  const link = normalizeImageUrl(href);

  return new ImageResolver(
    new URL(thumb),
    link ? new URL(link) : undefined
  ).resolve();
}

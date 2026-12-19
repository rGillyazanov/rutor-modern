import { originalPattern } from "@/core/media/contents/original-pattern";
import { thumbnailPattern } from "@/core/media/contents/thumbnail-pattern";
import { getViewerUrl } from "@/core/media/get-viewer-url";

export function isScreenshot(image: HTMLImageElement): boolean {
  const link = image.closest<HTMLAnchorElement>("a[href]");

  if (!link || image.closest(".hidewrap,[data-rm-hidden]") || !image.src) {
    return false;
  }

  return (
    !!getViewerUrl(link.href) ||
    thumbnailPattern.test(image.src) ||
    /\/thumbs?\/|\/small\/|\/preview\//i.test(image.src) ||
    originalPattern.test(link.pathname)
  );
}

import { viewerAddress } from "./metadata";

export function imageAddress(value?: string) {
  if (!value) return;
  try {
    const u = new URL(value, location.href);
    if (!/^https?:$/.test(u.protocol) || u.username || u.password) return;
    return u.href;
  } catch {
    return undefined;
  }
}
const direct = /\.(?:jpe?g|png|gif|webp|avif|bmp)$/i;
const scaled = /\.(?:th|md)\.(?:png|jpe?g|gif|webp)$/i;

export type Picture = { thumb: string; full: string; original: string };

// Keep the viewer URL as a fallback. Only rewrite known thumbnail layouts.
class ImageResolver {
  constructor(
    private readonly preview: URL,
    private readonly target?: URL,
  ) {}
  resolve(): Picture {
    const thumb = this.preview.href;
    const link = this.target?.href;
    // A linked FastPic original can have a different identifier from the inline image.
    const viewer = viewerAddress(link || thumb);
    if (viewer?.includes("/fullview/") && viewer.includes("/_"))
      return { thumb, full: thumb, original: viewer };
    const file =
      this.target &&
      direct.test(this.target.pathname) &&
      !scaled.test(this.target.pathname) &&
      !/\/thumbs?\//i.test(this.target.pathname)
        ? link
        : undefined;
    const full = file || this.largeImage() || thumb;
    return { thumb, full, original: link || full };
  }
  private largeImage() {
    const { hostname, pathname } = this.preview;
    if (
      hostname === "lostpix.com" &&
      /^\/thumbs\/\d{4}-\d\d\/\d\d\/[\da-z_-]+\.(png|jpe?g|gif|webp)$/i.test(
        pathname,
      )
    )
      return "https://lostpix.com" + pathname.replace("/thumbs/", "/img/");
    if (
      /^(?:[a-z0-9-]+\.)?radikal\.host$|^i\.ibb\.co$/i.test(hostname) &&
      scaled.test(pathname)
    )
      return "https://" + hostname + pathname.replace(/\.(th|md)\./i, ".");
    if (
      /^i\d+\.imageban\.ru$/.test(hostname) &&
      /^\/thumbs\/\d{4}\.\d\d\.\d\d\//.test(pathname)
    )
      return (
        "https://" +
        hostname +
        pathname.replace(
          /^\/thumbs\/(\d{4})\.(\d\d)\.(\d\d)\//,
          "/out/$1/$2/$3/",
        )
      );
    if (/^i\d+\.fastpic\.(?:org|ru)$/.test(hostname)) return this.fastPic();
  }
  private fastPic() {
    const { hostname, pathname } = this.preview;
    // FastPic often changes PNG originals to JPEG thumbnails. Read the actual extension from the matching viewer.
    if (
      !this.target ||
      !/^(www\.)?fastpic\.(?:org|ru)$/.test(this.target.hostname)
    )
      return;
    const match = this.target.pathname.match(
      /^\/(?:full)?view\/(\d+)\/(\d{4})\/(\d{4})\/(_?[\da-f]+)\.(png|jpe?g|gif|webp|avif)\.html$/i,
    );
    if (!match) return;
    const [, server, year, day, file, ext] = match;
    const stem =
      "/thumb/" + year + "/" + day + "/" + file.slice(-2) + "/" + file + ".";
    if (hostname.startsWith("i" + server + ".") && pathname.startsWith(stem))
      return "https://" + hostname + stem.replace("/thumb/", "/big/") + ext;
  }
}
export function resolveImage(src: string, href?: string) {
  const thumb = imageAddress(src);
  if (!thumb) return;
  const link = imageAddress(href);
  return new ImageResolver(
    new URL(thumb),
    link ? new URL(link) : undefined,
  ).resolve();
}
export function inlineScreen(img: HTMLImageElement) {
  const a = img.closest<HTMLAnchorElement>("a[href]");
  if (!a || img.closest(".hidewrap,[data-rm-hidden]") || !img.src) return false;
  return (
    !!viewerAddress(a.href) ||
    scaled.test(img.src) ||
    /\/thumbs?\/|\/small\/|\/preview\//i.test(img.src) ||
    direct.test(a.pathname)
  );
}

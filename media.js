export function imageAddress(value) {
  if (!value) return;
  try {
    const u = new URL(value, location.href);
    if (!/^https?:$/.test(u.protocol) || u.username || u.password) return;
    return u.href;
  } catch {}
}
const direct = /\.(?:jpe?g|png|gif|webp|avif|bmp)$/i;
export function resolveImage(src, href) {
  const thumb = imageAddress(src);
  if (!thumb) return;
  const link = imageAddress(href),
    preview = new URL(thumb),
    target = link && new URL(link);
  let full = target && direct.test(target.pathname) ? link : null;
  // Match a FastPic public viewer to its corresponding thumbnail before deriving the large image path.
  if (
    !full &&
    /^i\d+\.fastpic\.(?:org|ru)$/.test(preview.hostname) &&
    target &&
    /^(www\.)?fastpic\.(?:org|ru)$/.test(target.hostname)
  ) {
    const match = target.pathname.match(
      /^\/view\/(\d+)\/(\d{4})\/(\d{4})\/(_?[\da-f]+)\.(png|jpe?g|gif|webp)\.html$/i,
    );
    if (match) {
      const [, server, year, day, file, ext] = match;
      const stem =
        "/thumb/" + year + "/" + day + "/" + file.slice(-2) + "/" + file + ".";
      if (
        preview.hostname.startsWith("i" + server + ".") &&
        preview.pathname.startsWith(stem)
      )
        full =
          "https://" +
          preview.hostname +
          stem.replace("/thumb/", "/big/") +
          ext;
    }
  }
  if (
    !full &&
    /^i\d+\.imageban\.ru$/.test(preview.hostname) &&
    /^\/thumbs\/\d{4}\.\d\d\.\d\d\//.test(preview.pathname)
  ) {
    full =
      "https://" +
      preview.hostname +
      preview.pathname.replace(
        /^\/thumbs\/(\d{4})\.(\d\d)\.(\d\d)\//,
        "/out/$1/$2/$3/",
      );
  }
  return { thumb, full: full || thumb, original: link || full || thumb };
}
export function inlineScreen(img) {
  const a = img.closest("a[href]");
  if (!a || img.closest(".hidewrap,[data-rm-hidden]") || !img.src) return false;
  return (
    /\/thumbs?\/|\/small\/|\/preview\//i.test(img.src) ||
    direct.test(a.pathname)
  );
}

export async function loadPoster(
  href: string,
  signal: AbortSignal
): Promise<string | null> {
  const url = new URL(href, location.href);
  if (
    url.origin !== location.origin ||
    !/^\/torrent\/\d+(?:\/|$)/.test(url.pathname)
  )
    return null;
  const response = await fetch(url, {
    signal,
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) return null;
  // Parsing in a template keeps scripts and unrelated media inert.
  const template = document.createElement("template");
  template.innerHTML = await response.text();
  const intro =
    template.content.querySelector<HTMLTableElement>("#details")?.rows[0]
      ?.cells[1];
  const poster =
    intro?.querySelector('img[style*="float"][src]') ??
    intro?.querySelector(
      ":scope > img[src],:scope > a > img[src],:scope > center img[src]"
    );
  const src = poster?.getAttribute("src");
  if (!src || poster.closest(".hidewrap,.hidebody") || !URL.canParse(src, url))
    return null;
  const image = new URL(src, url);
  return /^https?:$/.test(image.protocol) ? image.href : null;
}

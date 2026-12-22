import { readTrailer } from "@/core/site/services/read-trailer";
export async function loadPreview(
  href: string,
  signal: AbortSignal,
  title = ""
) {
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
  template.innerHTML = (await response.text()).replace(
    /(<br\s*\/?>)[ \t]*\r?\n/gi,
    "$1"
  );
  const intro =
    template.content.querySelector<HTMLTableElement>("#details")?.rows[0]
      ?.cells[1];
  const poster =
    intro?.querySelector('img[style*="float"][src]') ??
    intro?.querySelector(
      ":scope > img[src],:scope > a > img[src],:scope > center img[src]"
    );
  const src = poster?.getAttribute("src");
  if (!intro) return null;
  let cover: string;
  if (src && !poster.closest(".hidewrap,.hidebody") && URL.canParse(src, url)) {
    const image = new URL(src, url);
    if (/^https?:$/.test(image.protocol)) cover = image.href;
  }
  for (const hidden of intro.querySelectorAll(
    "script,style,textarea,.hidebody,.hidewrap,[hidden]"
  ))
    hidden.remove();
  for (const line of intro.querySelectorAll("br,p,li,div")) line.after("\n");
  const description = intro.textContent
    .replace(/(^|\n)\s*Информация о фильме\s*:?\s*(?=\n|$)/gi, "$1")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n/g, "\n\n")
    .trim();
  return { cover, description, movie: readTrailer(title, intro) };
}

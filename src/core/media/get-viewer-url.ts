// Public, single-image viewer URLs only. Normalize hosts before the worker fetches anything.
export function getViewerUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 1024) {
    return;
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    return;
  }

  if (
    !/^https?:$/.test(url.protocol) ||
    url.username ||
    url.password ||
    url.port
  ) {
    return;
  }

  const server = url.hostname.match(/^i(\d{1,4})\.fastpic\.(?:org|ru)$/)?.[1];
  const originalPath = url.pathname.match(
    /^\/big\/(\d{4}\/\d{4})\/([\da-f]{2})\/(_?[\da-f]{30}\2\.(?:png|jpe?g|gif|webp|avif))$/i
  );

  if (server && originalPath) {
    return (
      "https://fastpic.org/fullview/" +
      server +
      "/" +
      originalPath[1] +
      "/" +
      originalPath[3] +
      ".html"
    );
  }

  if (
    /^(?:www\.)?postimg\.cc$/.test(url.hostname) &&
    /^\/[\da-z]{6,12}\/?$/i.test(url.pathname)
  ) {
    return "https://postimg.cc" + url.pathname;
  }

  if (
    /^(?:www\.)?fastpic\.(?:org|ru)$/.test(url.hostname) &&
    /^\/(?:full)?view\/\d{1,4}\/\d{4}\/\d{4}\/_?[\da-f]{32}\.(?:png|jpe?g|gif|webp|avif)\.html$/i.test(
      url.pathname
    )
  ) {
    return (
      "https://fastpic.org" + url.pathname.replace(/^\/view\//, "/fullview/")
    );
  }
}

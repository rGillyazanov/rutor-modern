export function kinopoiskId(description: Element) {
  const elements = description.querySelectorAll<
    HTMLAnchorElement | HTMLImageElement
  >('a[href*="kinopoisk.ru"],img[src*="kinopoisk.ru"]');
  let rating: string;
  for (const node of elements) {
    const href = "href" in node ? node.href : node.src;
    if (!URL.canParse(href)) continue;
    const { hostname, pathname } = new URL(href);
    if (!/^(?:(?:www|rating)\.)?kinopoisk\.ru$/.test(hostname)) continue;
    const film = pathname.match(
      /^\/(?:level\/\d+\/)?(?:film\/)?(?:film|series)\/+([1-9]\d{0,9})(?:\/|$)/
    )?.[1];
    if (film) return film;
    rating ??= pathname.match(/^\/(?:rating\/)?\/?([1-9]\d{0,9})\.gif$/)?.[1];
  }
  return rating;
}

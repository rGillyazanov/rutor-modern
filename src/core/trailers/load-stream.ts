export async function loadStream(hash: string) {
  const ids = hash.match(/^#([1-9]\d{0,9})\/([1-9]\d{0,9})$/);
  if (!ids) throw new Error("Missing trailer");
  const [, film, id] = ids;
  const response = await fetch(
    "https://widgets.kinopoisk.ru/discovery/trailer/" +
      id +
      "?onlyPlayer=1&autoplay=0&cover=1",
    {
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(4500),
    }
  );
  if (!response.ok) throw new Error("Trailer unavailable");
  const html = await response.text();
  const json = html.match(
    /<script\b[^>]*\bdata-state[^>]*>([^<]*)<\/script>/i
  )?.[1];
  const data = JSON.parse(decodeURIComponent(json));
  // Widget pages may list multiple films. Never use the first playlist blindly.
  const item = data.models.trailers[id];
  const url = new URL(item.streamUrl);
  if (
    String(item.id) !== id ||
    String(item.filmId) !== film ||
    url.origin !== "https://strm.yandex.ru" ||
    !url.pathname.endsWith(".m3u8")
  )
    throw new Error("Unrelated playlist");
  return url.href;
}

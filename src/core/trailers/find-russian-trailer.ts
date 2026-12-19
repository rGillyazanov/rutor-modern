export function findRussianTrailer(
  html: string,
  film: string,
  season?: number
) {
  let best = 0;
  let selected: string | null = null;
  for (const match of html.matchAll(
    /<a\b[^>]*\bhref=["']\/(?:film|series)\/(\d+)\/video\/(\d{1,10})\/?["'][^>]*>([\s\S]{1,260}?)<\/a>/gi
  )) {
    const [, id, video, caption] = match;
    const label = caption.replace(/<[^>]+>/g, " ").replaceAll("&nbsp;", " ");
    if (
      id !== film ||
      !/трейлер/i.test(label) ||
      /тизер|фрагмент|субтит|анализ|обзор|реакци|оригинал|видеоэссе|разбор/i.test(
        label
      )
    )
      continue;
    const audio =
      /дубл(?:ир|яж)|русск(?:ий|ая|ом|оязыч)|на русском|закадров|озвуч/i.test(
        label
      );
    if (!audio) continue;
    const number = Number(label.match(/сезон\s*№?\s*(\d+)/i)?.[1]);
    if (season && number && number !== season) continue;
    const score = (number === season ? 10 : 0) + (/дубл/i.test(label) ? 3 : 2);
    if (score > best) {
      best = score;
      selected = video;
    }
  }
  return selected;
}

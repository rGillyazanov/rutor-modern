import type { MovieData } from "@/core/movies/types/movie-data.types";
import { parseMovie } from "@/core/movies/parse-movie";
async function get(url: string, session = false) {
  const response = await fetch(url, {
    credentials: session ? "include" : "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(6000),
    redirect: session ? "error" : "follow",
  });
  return response.ok ? response.text() : "";
}
async function lookup(
  source: string,
  id: string,
  series: boolean
): Promise<MovieData> {
  if (source === "rating") {
    const xml = await get("https://rating.kinopoisk.ru/" + id + ".xml");
    return {
      kp: Number(xml.match(/<kp_rating[^>]*>([\d.]+)/)?.[1]),
      imdb: Number(xml.match(/<imdb_rating[^>]*>([\d.]+)/)?.[1]),
    };
  }
  const kp = source === "kp";
  const url = kp
    ? "https://www.kinopoisk.ru/" + (series ? "series/" : "film/") + id + "/"
    : "https://www.themoviedb.org/" +
      (series ? "tv/" : "movie/") +
      id +
      "?language=ru-RU";
  return parseMovie(await get(url, kp), kp);
}
export function movieCatalog(
  message: { type: string; source: string; id: string; series: boolean },
  sender: chrome.runtime.MessageSender,
  reply: (result: MovieData | null) => void
) {
  if (
    message?.type !== "movie-data" ||
    sender.id !== chrome.runtime.id ||
    !sender.tab ||
    sender.frameId !== 0 ||
    !/^https?:\/\/(?:www\.)?rutor\.(?:info|is)\//i.test(sender.url ?? "") ||
    !["rating", "kp", "tmdb"].includes(message.source) ||
    !/^[1-9]\d{0,9}$/.test(message.id)
  )
    return;
  void lookup(message.source, message.id, message.series).then(reply, () =>
    reply(null)
  );
  return true;
}

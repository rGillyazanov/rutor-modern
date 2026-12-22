import type { MovieMeta } from "@/core/movies/types/movie-meta.types";
import type { Trailer } from "@/core/models/types/trailer.types";
import type { TrailerSource } from "@/core/trailers/types/trailer-source.types";
import type { TrailerRequest } from "@/core/trailers/types/trailer-request.types";
import { lookupTrailer } from "@/features/release/components/Trailer/lookup-trailer";

async function request(message: TrailerRequest): Promise<string | null> {
  try {
    return await chrome.runtime.sendMessage(message);
  } catch {
    return null;
  }
}

export async function resolveTrailer(
  movie: Trailer,
  signal: AbortSignal,
  start = 0,
  cached?: MovieMeta
): Promise<TrailerSource | null> {
  const { kinopoisk, season, year, localized, name, embed } = movie;
  if (start === 0 && kinopoisk) {
    const id = await request({ type: "kp-trailer", film: kinopoisk, season });
    signal.throwIfAborted();
    if (id && /^[1-9]\d{0,9}$/.test(id)) {
      return {
        provider: "Кинопоиск",
        src: chrome.runtime.getURL("player.html") + "#" + kinopoisk + "/" + id,
        external:
          "https://www.kinopoisk.ru/film/" + kinopoisk + "/video/" + id + "/",
      };
    }
  }

  let problem: unknown;
  if (start < 2) {
    try {
      const src = await lookupTrailer(movie, signal, cached);
      if (src)
        return {
          provider: "Cinemeta",
          src,
          external: src.replace(
            "www.youtube-nocookie.com/embed/",
            "www.youtube.com/watch?v="
          ),
        };
    } catch (error) {
      problem = error;
    }
  }

  signal.throwIfAborted();
  const id = embed
    ? null
    : await request({
        type: "youtube-trailer",
        title: localized || name,
        year,
      });
  const src =
    embed ||
    (id && /^[\w-]{11}$/.test(id)
      ? "https://www.youtube-nocookie.com/embed/" + id
      : null);
  if (src)
    return {
      provider: src.includes("rutube.ru") ? "RuTube" : "YouTube",
      src,
      external: src
        .replace("www.youtube-nocookie.com/embed/", "www.youtube.com/watch?v=")
        .replace("/play/embed/", "/video/"),
    };
  if (problem) throw problem;
  return null;
}

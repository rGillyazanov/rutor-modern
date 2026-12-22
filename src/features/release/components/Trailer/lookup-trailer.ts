import type { MovieMeta } from "@/core/movies/types/movie-meta.types";
import type { Trailer } from "@/core/models/types/trailer.types";

import { loadMeta } from "@/core/movies/load-meta";
export async function lookupTrailer(
  movie: Trailer,
  signal: AbortSignal,
  cached?: MovieMeta
) {
  const meta =
    cached?.trailers?.length || cached?.trailerStreams?.length
      ? cached
      : await loadMeta(movie, signal);
  const video =
    meta?.trailers?.find((item: { type: string }) => item.type === "Trailer")
      ?.source ?? meta?.trailerStreams?.[0]?.ytId;
  return /^[\w-]{11}$/.test(video)
    ? "https://www.youtube-nocookie.com/embed/" + video
    : null;
}

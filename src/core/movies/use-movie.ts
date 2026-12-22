import { useQuery } from "@tanstack/react-query";
import type { Trailer } from "@/core/models/types/trailer.types";
import { loadMeta } from "@/core/movies/load-meta";
import type { MovieData } from "@/core/movies/types/movie-data.types";
const options = { retry: false, staleTime: 3600000 };
function useSource(source: string, id: string, series: boolean) {
  return useQuery<MovieData>({
    ...options,
    enabled: !!id,
    queryKey: ["movie-data", source, id, series],
    queryFn: async () =>
      (await chrome.runtime.sendMessage({
        type: "movie-data",
        source,
        id,
        series,
      })) ?? {},
  }).data;
}

export function useMovie(movie?: Trailer) {
  const meta = useQuery({
    ...options,
    enabled: !!movie,
    queryKey: ["cinemeta", movie],
    queryFn: ({ signal }) => loadMeta(movie, signal),
  }).data;
  const series = movie?.kind === "series";
  const tmdbId = movie?.tmdb || meta?.moviedb_id?.toString();
  const kpId = movie?.kinopoisk;
  const ratings = useSource("rating", kpId, series);
  const kp = useSource("kp", kpId, series);
  const tmdb = useSource("tmdb", tmdbId, series);
  const scores = [
    {
      label: "Кинопоиск",
      value: ratings?.kp || kp?.kp,
      href:
        "https://www.kinopoisk.ru/" +
        (series ? "series/" : "film/") +
        kpId +
        "/",
    },
    {
      label: "IMDb",
      value: ratings?.imdb || Number(meta?.imdbRating),
      href:
        movie?.imdb || meta?.id
          ? "https://www.imdb.com/title/" + (movie?.imdb || meta.id) + "/"
          : undefined,
    },
    {
      label: "TMDB",
      value: tmdb?.tmdb,
      href:
        "https://www.themoviedb.org/" + (series ? "tv/" : "movie/") + tmdbId,
    },
  ].filter((s) => s.value > 0 && s.value <= 10);
  const cast: MovieData["cast"] = kp?.cast?.length
    ? kp.cast
    : tmdb?.cast?.length
      ? tmdb.cast
      : (meta?.cast ?? []).map((name) => ({ name }));
  const episodes = series
    ? (meta?.videos ?? [])
        .filter(
          (v) =>
            v.season > 0 &&
            v.number > 0 &&
            typeof v.firstAired === "string" &&
            Number.isFinite(Date.parse(v.firstAired))
        )
        .sort((a, b) => a.season - b.season || a.number - b.number)
    : [];
  const season = movie?.season || episodes.at(-1)?.season;
  return {
    scores,
    cast,
    season,
    episodes: episodes.filter((v) => v.season === season),
  };
}

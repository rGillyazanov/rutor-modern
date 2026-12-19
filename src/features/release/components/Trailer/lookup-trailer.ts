import type { Trailer } from "@/core/models/types/trailer.types";

export async function lookupTrailer(
  { name, kind, year, imdb }: Trailer,
  signal: AbortSignal
) {
  if (!imdb && !year) return null;
  async function get(path: string) {
    const response = await fetch(
      "https://v3-cinemeta.strem.io/" + path + ".json",
      {
        signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
        credentials: "omit",
        referrerPolicy: "no-referrer",
      }
    );
    if (!response.ok) throw new Error("Trailer request failed");
    return response.json();
  }
  let id = imdb;
  if (!id) {
    const results = await get(
      "catalog/" + kind + "/top/search=" + encodeURIComponent(name)
    );
    const matches = results.metas.filter(
      (item: { name: string; releaseInfo: string }) =>
        item.name?.toLowerCase() === name.toLowerCase() &&
        String(item.releaseInfo).slice(0, 4) === year
    );
    if (matches.length !== 1 || !/^tt\d{5,12}$/.test(matches[0].id))
      return null;
    id = matches[0].id;
  }
  const { meta } = await get("meta/" + kind + "/" + id);
  const video =
    meta?.trailers?.find((item: { type: string }) => item.type === "Trailer")
      ?.source ?? meta?.trailerStreams?.[0]?.ytId;
  return /^[\w-]{11}$/.test(video)
    ? "https://www.youtube-nocookie.com/embed/" + video
    : null;
}

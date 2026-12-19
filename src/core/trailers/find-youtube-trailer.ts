function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\d]+/gu, " ")
    .trim();
}

export function findYoutubeTrailer(html: string, title: string, year: string) {
  const raw = html.match(
    /(?:var\s+)?ytInitialData\s*=\s*(\{.+?\});\s*<\/script>/s
  )?.[1];
  if (!raw) return null;
  const sections =
    JSON.parse(raw).contents?.twoColumnSearchResultsRenderer?.primaryContents
      ?.sectionListRenderer?.contents;
  const name = normalize(title);
  for (const section of sections ?? []) {
    for (const entry of section.itemSectionRenderer?.contents ?? []) {
      const video = entry.videoRenderer;
      const label = video?.title?.runs?.[0]?.text;
      if (typeof label !== "string" || !/^[\w-]{11}$/.test(video.videoId))
        continue;
      const words = normalize(label);
      if (
        !words.startsWith(name + " ") ||
        !/(?:русск|дубл|официальн).*трейлер|трейлер.*(?:русск|дубл)/i.test(
          words
        )
      )
        continue;
      if (/обзор|фанат|концепт|тизер|реакци|разбор|пароди|субтит/i.test(words))
        continue;
      if (year && !words.slice(name.length).split(" ").includes(year)) continue;
      return video.videoId as string;
    }
  }
  return null;
}

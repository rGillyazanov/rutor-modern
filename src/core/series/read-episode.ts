export function readEpisode(title: string) {
  const marker =
    title.match(
      /(?:^|[\s[(])(?:\d{1,2}[-–])?(\d{1,2})[xх](\d{1,4})(?:\s*[-–—]\s*(\d{1,4}))?/i
    ) ??
    title.match(/\bS(\d{1,2})(?:E(\d{1,4})(?:[-–]E?(\d{1,4}))?)?\b/i) ??
    title.match(
      /(\d{1,2})\s*сезон[а-я]*[ ,:]+(?:серии?[ :]+)?(\d{1,4})(?:\s*[-–]\s*(\d{1,4}))?/i
    ) ??
    title.match(/\[()(\d{1,4})[-–](\d{1,4})\s+из\s+\d+/i);
  if (!marker) return null;
  const name = title
    .slice(0, marker.index)
    .replace(/[\s[(]+$/, "")
    .trim();
  const season = Number(marker[1] || 1);
  const episode = Number(marker[3] || marker[2] || 0);
  return name ? { name, season, episode, complete: !marker[2] } : null;
}

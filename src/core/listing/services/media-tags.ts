import type { facets } from "@/core/listing/contents/facets";

const voices: Record<string, string> = {
  D: "Дубляж",
  P: "Многоголосая",
  P2: "Двухголосая",
  L: "Любительская",
  L2: "Любительская двухголосая",
  A: "Авторская",
  M: "Многоголосая",
  SUB: "Субтитры",
  SUBS: "Субтитры",
};
const codecs: [RegExp, string][] = [
  [/\b(?:avc|[hxх][. -]?264)\b/i, "H.264"],
  [/\b(?:hevc|[hxх][. -]?265)\b/i, "H.265"],
  [/\bav1\b/i, "AV1"],
  [/\b(?:xvid|divx)\b/i, "XviD / DivX"],
  [/\bvp9\b/i, "VP9"],
  [/\bmpeg-?2\b/i, "MPEG-2"],
];
const cache = new WeakMap<
  { name: string },
  Record<(typeof facets)[number][0], string[]>
>();

export function mediaTags(row: { name: string }) {
  const cached = cache.get(row);
  if (cached) return cached;
  const { name } = row;
  const quality = name.match(
    /\b(?:4320|2160|1080|720|576|480)[piр]?(?![\w])|\b(?:[48]K|UHD)\b/i
  )?.[0];
  const format = name.match(
    /\b(?:WEB[- ]?DL(?:Rip)?|WEBRip|BDRip|BDRemux|Blu-?ray|DVD(?:Rip)?|HDTV(?:Rip)?|TVRip|HDRip|UHD)\b/i
  )?.[0];
  const dv = /\b(?:dolby\s*vision|DV)\b/i.test(name);
  const hdr = /\bHDR(?:10)?\b/i.test(name);
  const voice = name
    .split("|")
    .slice(1)
    .flatMap((part) => part.split(/[,;/]+/))
    .map((v) => v.trim())
    .filter(
      (v) =>
        v &&
        v.length <= 48 &&
        !/^(?:\d+[kp]|hdr(?:10)?\b|sdr\b|dv\b|dolby|hevc|avc|[hx]\.?26|av1|uhd|кпк|repack|portable|pc\b|[0-9. ]+$)/i.test(
          v
        )
    )
    .map((v) => voices[v.toUpperCase()] ?? v);
  const tags = {
    year: [name.match(/[([]((?:19|20)\d{2})(?:[-–]\d{4})?[)\]]/)?.[1]].filter(
      Boolean
    ),
    quality: [
      quality &&
        (/^(4k|uhd)$/i.test(quality)
          ? "2160p"
          : /^8k$/i.test(quality)
            ? "4320p"
            : parseInt(quality, 10) + (/i$/i.test(quality) ? "i" : "p")),
      format?.toUpperCase(),
    ].filter(Boolean),
    codec: codecs.filter(([re]) => re.test(name)).map(([, label]) => label),
    voice: quality || format ? voice : [],
    hdr: [
      dv && "Dolby Vision",
      hdr && "HDR",
      /\bHDR10\+/i.test(name) && "HDR10+",
      /\bSDR\b/i.test(name) && "SDR",
    ].filter(Boolean) as string[],
  };
  cache.set(row, tags);
  return tags;
}

import type { ReleaseSummary } from "@/core/models/types/release-summary.types";
import type { categoryPresentation } from "@/core/contents/category-presentation";

export function describeRelease(
  name: string,
  known?: keyof typeof categoryPresentation
): ReleaseSummary {
  const quality = name.match(
    /\b(?:2160|1080|720|576|480)[piр](?![a-z])|\b(?:4K|8K)\b/i
  )?.[0];
  const format = name.match(
    /\b(?:WEB[- ]?DL(?:Rip)?|WEBRip|BDRip|BDRemux|Blu-?ray|DVD(?:Rip)?|HDTV(?:Rip)?|TVRip|HDRip|UHD|MP3|FLAC|AAC|APE|OGG|M4[AB]|WAV|PDF|EPUB|FB2|DJVU|MOBI|RTF|RePack|Portable|PC|Android|MacOS|Windows|Linux|APK|PS[345])\b/i
  )?.[0];
  const year = name.match(/\(((?:19|20)\d{2}(?:[-–]\d{4})?)\)/);
  let type = known;

  if (!type) {
    if (
      /\b(?:FB2|PDF|EPUB|RTF|DJVU|MOBI)\b|аудиокниг|читает |книг[аи ]/i.test(
        name
      )
    ) {
      type = "book";
    } else if (
      /футбол|теннис|хоккей|рестлинг|\b(?:UFC|NBA|NHL|WWE)\b/i.test(name)
    ) {
      type = "sport";
    } else if (/\b(?:MP3|FLAC|AAC|WAV|APE|OGG|M4A)\b/i.test(name) && !quality) {
      type = "audio";
    } else if (
      /расширение для (?:браузера|(?:google )?chrome|firefox|edge|opera)/i.test(
        name
      )
    ) {
      type = "soft";
    } else if (/\b(?:PC|DLCs?|GOG|PS[345]|XBOX|Nintendo)\b/i.test(name)) {
      type = "game";
    } else if (
      /\b(?:windows|android|linux|macos|apk|x64|x86|portable)\b/i.test(name)
    ) {
      type = "soft";
    } else if (
      /\b(?:S\d{1,3}(?:E\d+)?|\d{1,2}[xх]\d+)|\[\d{1,3}[-–]\d{1,3}|сезон/i.test(
        name
      )
    ) {
      type = "series";
    } else if (format || quality) {
      type = "film";
    } else {
      type = "other";
    }
  }

  let title = name;
  let detail = "";

  if (year?.index > 0) {
    title = name.slice(0, year.index).trim();
    detail = name.slice(year.index + year[0].length).trim();
  }

  const badges: string[] = [];

  if (year && detail) {
    for (const tag of [format, quality]) {
      if (tag && detail.includes(tag)) {
        badges.push(tag);
        detail = detail.replace(tag, "");
      }
    }

    detail = detail.replace(/^[\s|,.-]+/, "").replace(/\s+/g, " ");
  }

  return {
    type,
    title,
    year: year?.[1],
    badges,
    detail,
  };
}

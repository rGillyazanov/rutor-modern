import type { Trailer } from "@/core/models/types/trailer.types";
import { describeRelease } from "@/core/site/services/describe-release";
import { kinopoiskId } from "@/core/trailers/kinopoisk-id";
import { readEpisode } from "@/core/series/read-episode";

function player(url: URL) {
  if (
    /^(?:www\.|m\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(
      url.hostname
    )
  ) {
    const id = url.searchParams.get("v") ?? url.pathname.split("/").at(-1);
    if (/^[\w-]{11}$/.test(id))
      return "https://www.youtube-nocookie.com/embed/" + id;
  }
  if (/^(?:www\.)?rutube\.ru$/.test(url.hostname)) {
    const id = url.pathname.match(
      /^\/(?:video|play\/embed)\/([a-f0-9]{32})\/?$/i
    )?.[1];
    if (id) return "https://rutube.ru/play/embed/" + id;
  }
}

export function readTrailer(
  title: string,
  description: Element
): Trailer | undefined {
  const { type, year, title: heading } = describeRelease(title);
  const kinopoisk = kinopoiskId(description);
  const episode = readEpisode(heading);
  const titles = (episode?.name ?? heading).split(" / ");
  const name = titles.at(-1).trim();
  const localized = titles[0].trim();
  const kind = type === "series" || episode ? "series" : "movie";
  let tmdb: string;
  let imdb: string;
  let embed: string;
  for (const link of description.querySelectorAll<
    HTMLAnchorElement | HTMLIFrameElement
  >("a[href],iframe[src]")) {
    const href = "href" in link ? link.href : link.src;
    if (!URL.canParse(href)) continue;
    const url = new URL(href);
    if (/^(?:www\.)?themoviedb\.org$/.test(url.hostname))
      tmdb ??= url.pathname.match(/^\/(?:tv|movie)\/(\d{1,10})\b/)?.[1];
    if (/^(?:www\.)?imdb\.com$/.test(url.hostname))
      imdb ??= url.pathname.match(/^\/title\/(tt\d{5,12})\b/)?.[1];
    if (
      link.tagName === "IFRAME" ||
      /трейлер|trailer/i.test(
        link.textContent +
          " " +
          link.title +
          " " +
          link.previousSibling?.textContent?.slice(-50)
      )
    )
      embed ??= player(url);
  }
  if (
    !kinopoisk &&
    !embed &&
    !imdb &&
    !tmdb &&
    (!year || !["film", "series"].includes(type))
  )
    return;
  return {
    name,
    localized,
    kinopoisk,
    season: episode?.season,
    year: year?.slice(0, 4),
    kind,
    imdb,
    tmdb,
    embed,
  };
}

import type { MovieData } from "@/core/movies/types/movie-data.types";
export function parseMovie(html: string, kp: boolean): MovieData {
  const result: MovieData = { cast: [] };
  for (const match of html.matchAll(
    /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi
  )) {
    let film: {
      "@type": string;
      aggregateRating?: { ratingValue: number; bestRating: number };
      actor?: { name: string; url: string }[];
    };
    try {
      film = JSON.parse(match[1]);
    } catch {
      continue;
    }
    if (!["Movie", "TVSeries"].includes(film?.["@type"])) continue;
    const rating = film.aggregateRating;
    if (rating?.ratingValue)
      result[kp ? "kp" : "tmdb"] =
        (10 * Number(rating.ratingValue)) / Number(rating.bestRating || 10);
    if (!Array.isArray(film.actor)) continue;
    for (const actor of film.actor.slice(0, 12)) {
      if (!actor?.name || typeof actor.name !== "string") continue;
      const id = String(actor.url).match(
        kp ? /\/(?:name|person)\/(\d+)/ : /\/person\/(\d+)/
      )?.[1];
      if (!id) continue;
      const href =
        (kp
          ? "https://www.kinopoisk.ru/name/"
          : "https://www.themoviedb.org/person/") +
        id +
        (kp ? "/" : "");
      const block = html.match(
        new RegExp(
          '<a[^>]*href="/person/' + id + '(?:-|")[^>]*>([\\s\\S]{0,1800}?)</a>',
          "i"
        )
      )?.[1];
      const photo = kp
        ? "https://st.kp.yandex.net/images/actor_iphone/iphone360_" +
          id +
          ".jpg"
        : block?.match(
            /src="(https:\/\/(?:media|image)\.themoviedb\.org\/t\/p\/[\w/.-]+)"/
          )?.[1];
      result.cast.push({ name: actor.name, href, photo });
    }
    break;
  }
  if (kp && !result.cast.length) {
    const actors =
      html
        .split(/В главных ролях|В ролях|Акт[её]ры фильма/i)[1]
        ?.split(/Роли дублировали|Режисс[её]р|Полный список/i)[0] ?? "";
    for (const match of actors.matchAll(
      /<a[^>]+href="\/name\/(\d+)\/?"[^>]*>([^<>]{2,80})<\/a>/gi
    )) {
      const [, id, name] = match;
      const href = "https://www.kinopoisk.ru/name/" + id + "/";
      if (!result.cast.some((a) => a.href === href))
        result.cast.push({
          name,
          href,
          photo:
            "https://st.kp.yandex.net/images/actor_iphone/iphone360_" +
            id +
            ".jpg",
        });
      if (result.cast.length >= 10) break;
    }
  }
  return result;
}

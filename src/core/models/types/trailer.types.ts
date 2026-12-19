export type Trailer = {
  kind: "movie" | "series";
  name: string;
  year: string;
  imdb?: string;
  kinopoisk?: string;
  localized?: string;
  season?: number;
  embed?: string;
};

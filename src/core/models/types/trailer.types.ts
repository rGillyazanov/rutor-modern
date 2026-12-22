export type Trailer = {
  kind: "movie" | "series";
  name: string;
  year: string;
  tmdb?: string;
  imdb?: string;
  kinopoisk?: string;
  localized?: string;
  season?: number;
  embed?: string;
};

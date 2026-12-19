export type Trailer = {
  kind: "movie" | "series";
  name: string;
  year: string;
  imdb?: string;
  embed?: string;
};

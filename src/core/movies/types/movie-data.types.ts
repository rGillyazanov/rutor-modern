export type MovieData = {
  kp?: number;
  imdb?: number;
  tmdb?: number;
  cast?: { name: string; photo?: string; href?: string }[];
};

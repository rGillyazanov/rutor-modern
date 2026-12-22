export type MovieMeta = {
  id: string;
  moviedb_id?: number;
  imdbRating?: string;
  cast?: string[];
  videos?: {
    name: string;
    season: number;
    number: number;
    firstAired: string;
  }[];
  trailers?: { type: string; source: string }[];
  trailerStreams?: { ytId: string }[];
};

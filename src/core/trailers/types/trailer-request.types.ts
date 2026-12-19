export type TrailerRequest = {
  type: "kp-trailer" | "youtube-trailer";
  film?: string;
  season?: number;
  title?: string;
  year?: string;
};

import type { ReleaseSummary } from "@/core/models/types/release-summary.types";

export type ReleaseRow = ReleaseSummary & {
  name: string;
  url: string;
  download?: string;
  magnet?: string;
  comments: string;
  date: string;
  time: number;
  size: string;
  bytes: number;
  seeds: number;
  leeches: number;
};

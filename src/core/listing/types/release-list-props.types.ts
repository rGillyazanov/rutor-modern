import type { ReleaseRow } from "@/core/models/types/release-row.types";

export type ReleaseListProps = {
  rows: ReleaseRow[];
  label: string;

  compact?: boolean;
};

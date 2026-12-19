import type { TrackerPage } from "@/core/models/types/tracker-page.types";

export type CategorySectionProps = {
  row: TrackerPage["catalog"]["rows"][number];
  force: boolean;
};

import type { TrackerPage } from "@/core/models/types/tracker-page.types";

export type TrackerNewsProps = {
  page: TrackerPage;
  host: HTMLDivElement;
  setNewsOpen: (open: boolean) => void;
};

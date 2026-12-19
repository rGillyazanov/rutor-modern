import type { ReleaseDetails } from "@/core/models/types/release-details.types";

export type DownloadLinksProps = {
  info: Pick<ReleaseDetails, "download" | "magnet" | "file">;
  iconOnly?: boolean;
};

import type { GuideGroup } from "@/core/models/types/guide-group.types";
import type { ReleaseRow } from "@/core/models/types/release-row.types";

export type ReleaseDetails = {
  download?: string;
  file: string;
  magnet?: string;
  description: string;
  extras: {
    label: string;
    search?: boolean;
    href?: string;
    invoke?: () => void;
  }[];
  fields: {
    label: string;
    slot: string;
    display?: string;
    interactive?: boolean;
    bookmark?: string;
  }[];
  related: ReleaseRow[];
  relatedTitle?: string;
  guide?: GuideGroup[];
  poster?: string;
  posterLink?: string;
  leading?: string;
  files?: {
    label: string;
    path?: string;
    toggle?: () => void;
    slot?: string;
  };
  size?: string;
  category?: {
    label: string;
    href?: string;
  };
};

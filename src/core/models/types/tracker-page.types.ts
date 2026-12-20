import type { ReleaseEdit } from "@/core/models/types/release-edit.types";
import type { BbExample } from "@/core/models/types/bb-example.types";
import type { CategoryDefinition } from "@/core/models/types/category-definition.types";
import type { CommentEntry } from "@/core/models/types/comment-entry.types";
import type { CommentForm } from "@/core/models/types/comment-form.types";
import type { ReleaseDetails } from "@/core/models/types/release-details.types";
import type { ResultPagination } from "@/core/models/types/result-pagination.types";
import type { ReleaseRow } from "@/core/models/types/release-row.types";
import type { Catalog } from "@/core/models/types/catalog.types";
import type { ProfileSection } from "@/core/models/types/profile-section.types";
import type { UserProfile } from "@/core/models/types/user-profile.types";
import type { UploadModel } from "@/core/models/types/upload-model.types";

export type TrackerPage = {
  content: Element;
  path: string;
  groups: {
    label: string;
    href: string;
    rows: ReleaseRow[];
  }[];
  index: Element;
  filter: HTMLFieldSetElement;
  mode: string;
  title: string;
  home: boolean;
  news: {
    url: string;
    title: string;
    date: string;
  }[];
  search: string;
  category: CategoryDefinition;
  pager: Element;
  pagination?: ResultPagination;
  detach?: () => void;
  empty?: boolean;
  catalog?: Catalog;
  profile?: UserProfile;
  upload?: UploadModel;
  edit?: ReleaseEdit;
  words?: string[];
  section?: ProfileSection;
  sectionPager?: { previous?: string; next?: string };
  auth?: {
    action: string;
    method: string;
  }[];
  contact?: string[];
  composer?: CommentForm;
  examples?: BbExample[];
  info?: ReleaseDetails;
  messages?: CommentEntry[];
  write?: string;
};

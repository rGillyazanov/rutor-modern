import type { ProfileSection } from "@/core/models/types/profile-section.types";
import type { ReleaseRow } from "@/core/models/types/release-row.types";

export type UserProfile = {
  publicPage: boolean;
  moderation: ReleaseRow[];
  name: string;
  rank: string;
  registered: string;
  links: Partial<Record<ProfileSection, string>>;
};

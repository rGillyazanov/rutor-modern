import type { ProfileSection } from "@/core/models/types/profile-section.types";

export type UserProfile = {
  name: string;
  rank: string;
  registered: string;
  links: Partial<Record<ProfileSection, string>>;
};

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface ProfileListCardProps {
  title: string;
  icon: LucideIcon;
  count: number;
  className: string;
  children: ReactNode;
}

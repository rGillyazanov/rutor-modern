import type { ReactNode } from "react";

export type TopCategoryTabsProps = {
  value: string;
  onValueChange: (value: string) => void;
  panels: { value: string; label: string; content: ReactNode }[];
};

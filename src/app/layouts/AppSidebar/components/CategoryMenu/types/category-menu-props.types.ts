import type React from "react";

export type CategoryMenuProps = {
  children: React.ReactNode;

  path: string;
  items: {
    title: string;
    url: string;
    icon: React.ReactNode;
    isActive?: boolean;
    items?: {
      title: string;
      url: string;
      isActive?: boolean;
    }[];
  }[];
};

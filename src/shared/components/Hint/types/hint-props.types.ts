import type React from "react";

export type HintProps = {
  label: string;
  children: React.ReactElement;
  side?: "top" | "bottom" | "left" | "right";
};

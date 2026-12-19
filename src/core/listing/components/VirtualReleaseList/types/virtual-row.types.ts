import type { Key } from "react";

export type VirtualRow = {
  index: number;
  key: Key;
  start?: number;
  end?: number;
};

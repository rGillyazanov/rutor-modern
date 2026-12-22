import type { InsertText } from "@/features/release/components/CommentEditor/types/insert-text.types";

export type FormatBarProps = {
  insert: InsertText;
  selection: () => string;
  code?: boolean;
  onToggle?: () => void;
};

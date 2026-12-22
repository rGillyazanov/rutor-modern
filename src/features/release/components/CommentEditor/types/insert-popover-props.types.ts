import type { FormatBarProps } from "@/features/release/components/CommentEditor/types/format-bar-props.types";

export type InsertPopoverProps = Pick<
  FormatBarProps,
  "insert" | "selection"
> & {
  kind: "img" | "url";
};

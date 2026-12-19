import type { ReleaseRowProps } from "@/core/listing/types/release-row-props.types";

export type ReleaseEntryProps = ReleaseRowProps & {
  card: boolean;
  index: number;
};

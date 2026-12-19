import type { defaultSort } from "@/core/listing/contents/default-sort";
import type { ReleaseListProps } from "@/core/listing/types/release-list-props.types";

export type ReleaseGroupProps = ReleaseListProps & {
  sort: typeof defaultSort;
  setSort: (sort: typeof defaultSort) => void;
};

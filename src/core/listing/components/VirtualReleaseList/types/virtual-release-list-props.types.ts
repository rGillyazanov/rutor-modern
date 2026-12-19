import type { ReleaseListProps } from "@/core/listing/types/release-list-props.types";

export type VirtualReleaseListProps = Omit<ReleaseListProps, "label">;

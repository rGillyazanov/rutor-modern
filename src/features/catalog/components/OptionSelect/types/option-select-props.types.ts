import type { SelectionProps } from "@/features/catalog/types/selection-props.types";

export type OptionSelectProps = SelectionProps & {
  label: string;
  options: Record<string, string>;
};

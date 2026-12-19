import type React from "react";

export type SearchInputProps = React.PropsWithChildren<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
  quick?: boolean;
  error?: string;
}>;

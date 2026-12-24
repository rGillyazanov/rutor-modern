import { Search, X } from "@/shared/ui/icons";
import { useRef } from "react";
import type { JSX } from "react";

import type { SearchInputProps } from "@/shared/components/SearchInput/types/search-input-props.types";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/shared/ui/input-group";
import { Kbd } from "@/shared/ui/kbd";

export function SearchInput({
  label,
  value,
  onChange,
  placeholder,
  inputRef,
  quick = false,
  error,
  children,
}: SearchInputProps): JSX.Element {
  const ref = useRef<HTMLInputElement>(null);
  const field = inputRef || ref;

  return (
    <InputGroup className={quick ? "quick-search" : undefined}>
      <InputGroupInput
        ref={field}
        aria-label={label}
        aria-invalid={!!error}
        value={value}
        autoComplete="off"
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      <InputGroupAddon>
        {quick ? (
          <InputGroupButton
            type="submit"
            size="icon-xs"
            aria-label="Найти"
          >
            <Search />
          </InputGroupButton>
        ) : (
          <Search />
        )}
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        {value ? (
          <InputGroupButton
            size="icon-xs"
            aria-label={"Очистить " + label}
            onClick={() => {
              onChange("");
              field.current?.focus();
            }}
          >
            <X />
          </InputGroupButton>
        ) : quick ? (
          <Kbd>Ctrl + Space</Kbd>
        ) : null}
        {children}
      </InputGroupAddon>
    </InputGroup>
  );
}

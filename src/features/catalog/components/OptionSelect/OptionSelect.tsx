import { useId } from "react";
import type { JSX } from "react";

import type { OptionSelectProps } from "@/features/catalog/components/OptionSelect/types/option-select-props.types";
import { Field, FieldLabel } from "@/shared/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

export function OptionSelect({
  label,
  options,
  value,
  update,
}: OptionSelectProps): JSX.Element {
  const id = useId();

  return (
    <Field>
      <FieldLabel id={id}>{label}</FieldLabel>
      <Select
        modal={false}
        items={options}
        value={String(value)}
        onValueChange={(optionValue) =>
          optionValue != null && update(optionValue)
        }
      >
        <SelectTrigger
          aria-labelledby={id}
          className="w-full"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          align="start"
        >
          <SelectGroup>
            {Object.entries<string>(options).map(([optionValue, name]) => (
              <SelectItem
                key={optionValue}
                value={optionValue}
              >
                {name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}

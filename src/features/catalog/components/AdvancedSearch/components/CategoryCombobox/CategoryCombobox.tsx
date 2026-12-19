import { useId } from "react";
import type { JSX } from "react";

import type { CategoryComboboxProps } from "@/features/catalog/components/AdvancedSearch/components/CategoryCombobox/types/category-combobox-props.types";
import { categoryOptions } from "@/features/catalog/contents/category-options";
import { Button } from "@/shared/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/shared/ui/combobox";
import { Field, FieldLabel } from "@/shared/ui/field";

export function CategoryCombobox({
  value,
  update,
}: CategoryComboboxProps): JSX.Element {
  const id = useId();

  return (
    <Field>
      <FieldLabel id={id}>Категория</FieldLabel>
      <Combobox
        items={categoryOptions}
        value={
          categoryOptions.find((category) => category.value === value) ||
          categoryOptions[0]
        }
        onValueChange={(selection) => update(selection?.value || "0")}
        autoHighlight
        modal={false}
      >
        <ComboboxTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
            />
          }
          aria-labelledby={id}
        >
          <ComboboxValue />
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput
            aria-label="Найти категорию"
            placeholder="Найти категорию…"
            showTrigger={false}
          />
          <ComboboxEmpty>Категория не найдена</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem
                key={item.value}
                value={item}
              >
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}

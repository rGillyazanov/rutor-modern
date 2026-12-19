import { ArrowDown, ArrowUp, ChevronDown } from "lucide-react";
import type { JSX } from "react";

import type { SortOrderProps } from "@/features/catalog/components/AdvancedSearch/components/SortOrder/types/sort-order-props.types";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { Field, FieldLabel } from "@/shared/ui/field";

export function SortOrder({ value, update }: SortOrderProps): JSX.Element {
  return (
    <Field>
      <FieldLabel>Порядок</FieldLabel>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="justify-start"
            />
          }
          aria-label="Порядок сортировки"
        >
          {value === "1" ? (
            <ArrowUp data-icon="inline-start" />
          ) : (
            <ArrowDown data-icon="inline-start" />
          )}
          {value === "1" ? "По возрастанию" : "По убыванию"}
          <ChevronDown
            data-icon="inline-end"
            className="ms-auto"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuRadioGroup
              value={value}
              onValueChange={update}
            >
              {[
                ["0", "По убыванию"],
                ["1", "По возрастанию"],
              ].map(([direction, text]) => (
                <DropdownMenuRadioItem
                  value={direction}
                  key={direction}
                >
                  {text}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Field>
  );
}

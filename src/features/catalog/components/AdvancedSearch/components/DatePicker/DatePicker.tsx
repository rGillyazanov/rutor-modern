import { CalendarDays } from "@/shared/ui/icons";
import { useState } from "react";
import type { JSX } from "react";
import { ru } from "react-day-picker/locale";

import type { DatePickerProps } from "@/features/catalog/components/AdvancedSearch/components/DatePicker/types/date-picker-props.types";
import { formatSearchDate } from "@/features/catalog/services/format-search-date";
import { parseTrackerDate } from "@/shared/lib/parse-tracker-date";
import { Button } from "@/shared/ui/button";
import { Calendar } from "@/shared/ui/calendar";
import { Field, FieldLabel } from "@/shared/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

export function DatePicker({
  label,
  value,
  update,
}: DatePickerProps): JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Popover
        open={open}
        onOpenChange={setOpen}
      >
        <PopoverTrigger
          aria-label={
            label +
            " " +
            (parseTrackerDate(formatSearchDate(value))?.label || "Любая дата")
          }
          render={
            <Button
              type="button"
              variant="outline"
              className="justify-start"
            />
          }
        >
          <CalendarDays data-icon="inline-start" />
          {parseTrackerDate(formatSearchDate(value))?.label || "Любая дата"}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-auto p-0"
        >
          <Calendar
            mode="single"
            locale={ru}
            defaultMonth={value}
            selected={value}
            onSelect={(date) => {
              update(date);
              setOpen(false);
            }}
          />
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              update(undefined);
              setOpen(false);
            }}
          >
            Очистить дату
          </Button>
        </PopoverContent>
      </Popover>
    </Field>
  );
}

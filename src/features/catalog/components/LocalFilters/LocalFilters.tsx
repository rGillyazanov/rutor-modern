import { RotateCcw } from "lucide-react";
import React from "react";
import type { JSX } from "react";

import { categoryPresentation } from "@/core/contents/category-presentation";
import { defaultSort } from "@/core/listing/contents/default-sort";
import { OptionSelect } from "@/features/catalog/components/OptionSelect";
import { SortOrder } from "@/features/catalog/components/AdvancedSearch/components/SortOrder";
import type { LocalFiltersProps } from "@/features/catalog/components/LocalFilters/types/local-filters-props.types";
import { sortOptions } from "@/features/catalog/contents/sort-options";
import { PreferenceSwitch } from "@/shared/components/PreferenceSwitch";
import { SearchInput } from "@/shared/components/SearchInput";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter } from "@/shared/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/shared/ui/field";

export function LocalFilters({
  groups,
  filter,
  setFilter,
  sort,
  setSort,
  reset,
  count,
  mode,
}: LocalFiltersProps): JSX.Element {
  const kinds = React.useMemo(() => {
    // Keep the selected type visible even on a page with no matching rows.
    const available = new Set([filter.kind]);

    for (const group of groups) {
      for (const { type } of group.rows) {
        available.add(type);
      }
    }

    return Object.fromEntries([
      ["all", "Все типы"],
      ...Object.entries(categoryPresentation)
        .filter(([type]) => available.has(type))
        .map(([type, [, label]]) => [type, label]),
    ]);
  }, [groups, filter.kind]);

  return (
    <Card size="sm">
      <CardContent>
        <FieldGroup className="form-grid">
          <Field>
            <FieldLabel>Название</FieldLabel>
            <SearchInput
              label="Название на странице"
              value={filter.text}
              onChange={(text) =>
                setFilter({
                  ...filter,
                  text,
                })
              }
              placeholder="Найти на странице"
            />
          </Field>
          <OptionSelect
            label="Тип раздачи"
            value={filter.kind || "all"}
            update={(value) =>
              setFilter({
                ...filter,
                kind: value === "all" ? "" : value,
              })
            }
            options={kinds}
          />
          <OptionSelect
            label="Сортировка"
            value={sort.key || "original"}
            options={sortOptions}
            update={(value) =>
              setSort(
                value === "original"
                  ? defaultSort
                  : {
                      key: value,
                      dir: value === "name" ? 1 : -1,
                    }
              )
            }
          />
          {sort.key && (
            <SortOrder
              value={sort.dir === 1 ? "1" : "0"}
              update={(value) =>
                setSort({
                  ...sort,
                  dir: value === "1" ? 1 : -1,
                })
              }
            />
          )}
          <PreferenceSwitch
            label="Только с сидами"
            value={filter.alive}
            update={(alive) =>
              setFilter({
                ...filter,
                alive,
              })
            }
          />
        </FieldGroup>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-3">
        <span
          role="status"
          className="caption"
        >
          Показано {count} из{" "}
          {groups.reduce((total, group) => total + group.rows.length, 0)}
        </span>
        {mode && (
          <Button
            size="sm"
            variant="link"
            nativeButton={false}
            render={<a href={mode} />}
          >
            {groups.length > 1 ? "Общим списком" : "По категориям"}
          </Button>
        )}
        <Button
          size="sm"
          className="ms-auto"
          variant="ghost"
          onClick={reset}
        >
          <RotateCcw data-icon="inline-start" />
          Сбросить
        </Button>
      </CardFooter>
    </Card>
  );
}

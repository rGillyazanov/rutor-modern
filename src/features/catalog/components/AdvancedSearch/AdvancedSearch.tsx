import { Search } from "@/shared/ui/icons";
import { useState } from "react";
import type { FormEvent, JSX } from "react";

import { navigate } from "@/core/navigation/navigate";
import { CategoryCombobox } from "@/features/catalog/components/AdvancedSearch/components/CategoryCombobox";
import { DatePicker } from "@/features/catalog/components/AdvancedSearch/components/DatePicker";
import { OptionSelect } from "@/features/catalog/components/OptionSelect";
import { SortOrder } from "@/features/catalog/components/AdvancedSearch/components/SortOrder";
import type { AdvancedSearchProps } from "@/features/catalog/components/AdvancedSearch/types/advanced-search-props.types";
import { matchLabels } from "@/features/catalog/contents/match-labels";
import { scopeLabels } from "@/features/catalog/contents/scope-labels";
import { sortLabels } from "@/features/catalog/contents/sort-labels";
import { buildSearchUrl } from "@/features/catalog/services/build-search-url";
import { readSearchOptions } from "@/features/catalog/services/read-search-options";
import { validateSearch } from "@/features/catalog/services/validate-search";
import type { SearchOptions } from "@/features/catalog/types/search-options.types";
import { SearchInput } from "@/shared/components/SearchInput";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter } from "@/shared/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/shared/ui/field";

export function AdvancedSearch({ page }: AdvancedSearchProps): JSX.Element {
  const [options, setOptions] = useState(() => readSearchOptions(page));
  const [error, setError] = useState("");

  const updateField =
    <K extends keyof SearchOptions>(field: K) =>
    (value: SearchOptions[K]) => {
      setOptions((previous) => ({
        ...previous,
        [field]: value,
      }));
      setError("");
    };

  const availableSortLabels = { ...sortLabels };

  if (!options.search) {
    delete availableSortLabels[10];
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const issue = validateSearch(options);

    setError(issue);

    if (!issue) {
      navigate(buildSearchUrl(options));
    }
  };

  const handleReset = () => {
    setOptions({
      ...options,
      category: "0",
      method: "0",
      query: "",
      scope: "0",
      dir: "0",
      sort: "0",
      start: undefined,
      end: undefined,
    });
    setError("");
  };

  return (
    <form
      className="advanced"
      aria-label={options.search ? "Расширенный поиск" : "Фильтры каталога"}
      onSubmit={handleSubmit}
    >
      <Card>
        <CardContent>
          <FieldGroup className="form-grid">
            {options.search && (
              <Field
                className="col-span-full"
                data-invalid={!!error}
              >
                <FieldLabel>Поисковый запрос</FieldLabel>
                <SearchInput
                  label="Поисковый запрос"
                  value={options.query}
                  onChange={updateField("query")}
                  error={error}
                  placeholder="Название, год или формат"
                />
                {error ? (
                  <FieldError role="alert">{error}</FieldError>
                ) : (
                  <FieldDescription>Минимум 3 символа</FieldDescription>
                )}
              </Field>
            )}
            <CategoryCombobox
              value={options.category}
              update={updateField("category")}
            />
            {options.search ? (
              <>
                <OptionSelect
                  label="Совпадение"
                  options={matchLabels}
                  value={options.method}
                  update={updateField("method")}
                />
                <OptionSelect
                  label="Где искать"
                  options={scopeLabels}
                  value={options.scope}
                  update={updateField("scope")}
                />
              </>
            ) : (
              <>
                <DatePicker
                  label="С даты"
                  value={options.start}
                  update={updateField("start")}
                />
                <DatePicker
                  label="До даты"
                  value={options.end}
                  update={updateField("end")}
                />
              </>
            )}
            <OptionSelect
              label="Сортировка"
              value={options.sort}
              options={availableSortLabels}
              update={updateField("sort")}
            />
            <SortOrder
              value={options.dir}
              update={updateField("dir")}
            />
            {!options.search && error && (
              <FieldError
                className="col-span-full"
                role="alert"
              >
                {error}
              </FieldError>
            )}
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex flex-wrap justify-end gap-2">
          <Button
            variant="ghost"
            type="button"
            onClick={handleReset}
          >
            Сбросить
          </Button>
          <Button type="submit">
            {options.search ? (
              <>
                <Search data-icon="inline-start" />
                Найти раздачи
              </>
            ) : (
              "Показать раздачи"
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}

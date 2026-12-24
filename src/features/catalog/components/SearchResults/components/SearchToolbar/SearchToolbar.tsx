import { Rows3, Rows4 } from "lucide-react";
import { ChevronDown, Clock3, SlidersHorizontal } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { SearchToolbarProps } from "@/features/catalog/components/SearchResults/components/SearchToolbar/types/search-toolbar-props.types";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";

export function SearchToolbar({
  page,
  hasFilters,
  count,
  filtersOpen,
  setFiltersOpen,
  compact,
  save,
}: SearchToolbarProps): JSX.Element {
  return (
    <div className="toolbar">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <h1>{page.title}</h1>
        {page.pagination?.total && (
          <Badge variant="secondary">Найдено {page.pagination.total}</Badge>
        )}
        {(page.home || page.path === "/top") && (
          <Badge variant="secondary">
            <Clock3 data-icon="inline-start" />
            За 24 часа
          </Badge>
        )}
      </div>
      <div className="flex items-center gap-3">
        <Button
          aria-label="Фильтры"
          variant={hasFilters ? "secondary" : "outline"}
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <SlidersHorizontal data-icon="inline-start" />
          Фильтры{hasFilters && <Badge>{count}</Badge>}
          <ChevronDown data-icon="inline-end" />
        </Button>
        <ToggleGroup
          variant="outline"
          spacing={0}
          aria-label="Плотность таблицы"
          value={[compact ? "compact" : "regular"]}
          onValueChange={([density]) =>
            density && save({ compact: density === "compact" })
          }
        >
          <ToggleGroupItem
            value="regular"
            aria-label="Обычный вид"
            title="Обычный вид"
          >
            <Rows3 />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="compact"
            aria-label="Компактный вид"
            title="Компактный вид"
          >
            <Rows4 />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}

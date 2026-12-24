import { memo, useDeferredValue, useMemo, useState } from "react";
import type { JSX } from "react";

import { ReleaseGroup } from "@/core/listing/components/ReleaseGroup";
import { useListingQuery } from "@/core/listing/hooks/use-listing-query";
import { filterReleases } from "@/core/listing/services/filter-releases";
import { ListingQuery } from "@/core/listing/services/listing-query";
import { AdvancedSearch } from "@/features/catalog/components/AdvancedSearch";
import { LocalFilters } from "@/features/catalog/components/LocalFilters";
import { ResultPagination } from "@/features/catalog/components/ResultPagination";
import { SearchToolbar } from "@/features/catalog/components/SearchResults/components/SearchToolbar";
import { TopCategoryTabs } from "@/features/catalog/components/SearchResults/components/TopCategoryTabs";
import type { SearchResultsProps } from "@/features/catalog/components/SearchResults/types/search-results-props.types";
import { EmptyState } from "@/shared/components/EmptyState";
import { Fade } from "@/shared/components/Fade";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";

export const SearchResults = memo(function SearchResults({
  page,
  compact,
  save,
}: SearchResultsProps): JSX.Element {
  const { filter, sort, setFilter, setSort, reset } = useListingQuery();
  const [filtersOpen, setFiltersOpen] = useState(
    Object.values(filter).some(Boolean)
  );
  const [topCategory, setTopCategory] = useState("all");
  const groupedTop = page.path === "/top" && page.groups.length > 1;
  const pages = useMemo(() => {
    const query = new ListingQuery({ filter, sort });

    return page.pagination?.pages.map((item) =>
      item.href ? { ...item, href: query.href(item.href) } : item
    );
  }, [page.pagination, filter, sort]);
  const deferredFilter = useDeferredValue(filter);
  const visibleGroups = useMemo(
    () => filterReleases(page.groups, deferredFilter, sort),
    [page.groups, deferredFilter, sort]
  );
  const groupsFor = (value: string) => {
    if (value === "all") return visibleGroups;
    const original = page.groups[Number(value)];
    return visibleGroups.filter(
      (group) => group.href === original.href && group.label === original.label
    );
  };
  const count = groupsFor(groupedTop ? topCategory : "all").reduce(
    (total, group) => total + group.rows.length,
    0
  );
  const hasFilters = Object.values(filter).some(Boolean) || Boolean(sort.key);
  const filters = (
    <LocalFilters
      groups={page.groups}
      filter={filter}
      setFilter={setFilter}
      sort={sort}
      setSort={setSort}
      reset={reset}
      count={count}
      mode={page.mode}
    />
  );

  const results = (groups: typeof visibleGroups) => (
    <>
      {!groups.length ? (
        <EmptyState
          note="Попробуйте другие условия отбора."
          reset={reset}
        />
      ) : null}
      <div className="result-stack">
        {groups.map((group, index) => (
          <section
            key={group.href || group.label || index}
            className={page.groups.length > 1 ? "grouped" : undefined}
          >
            {page.groups.length > 1 &&
              group.label &&
              (index !== 0 || group.href) && (
                <h2>
                  {group.href ? (
                    <a href={group.href}>{group.label} ›</a>
                  ) : (
                    group.label
                  )}
                </h2>
              )}
            <ReleaseGroup
              rows={group.rows}
              label={group.label || page.title}
              sort={sort}
              setSort={setSort}
              compact={compact}
            />
          </section>
        ))}
      </div>
    </>
  );

  return (
    <>
      <SearchToolbar
        page={page}
        count={count}
        filtersOpen={filtersOpen}
        setFiltersOpen={setFiltersOpen}
        hasFilters={hasFilters}
        compact={compact}
        save={save}
      />
      <Fade>
        {filtersOpen &&
          (page.filter ? (
            <Tabs defaultValue="local">
              <TabsList>
                <TabsTrigger value="local">На странице</TabsTrigger>
                <TabsTrigger value="server">
                  {page.search != null ? "Уточнить поиск" : "Весь каталог"}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="local">{filters}</TabsContent>
              <TabsContent value="server">
                <AdvancedSearch page={page} />
              </TabsContent>
            </Tabs>
          ) : (
            filters
          ))}
      </Fade>
      {groupedTop ? (
        <TopCategoryTabs
          value={topCategory}
          onValueChange={setTopCategory}
          panels={[
            { value: "all", label: "Все", content: results(visibleGroups) },
            ...page.groups.map((group, index) => ({
              value: String(index),
              label: group.label || page.title,
              content: results(groupsFor(String(index))),
            })),
          ]}
        />
      ) : (
        results(visibleGroups)
      )}
      {pages?.length > 1 && <ResultPagination pages={pages} />}
    </>
  );
});

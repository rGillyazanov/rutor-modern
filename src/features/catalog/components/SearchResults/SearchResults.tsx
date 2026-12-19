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
import type { SearchResultsProps } from "@/features/catalog/components/SearchResults/types/search-results-props.types";
import { EmptyState } from "@/shared/components/EmptyState";
import { Fade } from "@/shared/components/Fade";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";

export const SearchResults = memo(function SearchResults({
  page,
  view,
  compact,
  save,
}: SearchResultsProps): JSX.Element {
  const { filter, sort, setFilter, setSort, reset } = useListingQuery();
  const [filtersOpen, setFiltersOpen] = useState(
    Boolean(filter.text || filter.kind || filter.alive)
  );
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
  const count = visibleGroups.reduce(
    (total, group) => total + group.rows.length,
    0
  );
  const hasFilters = !!(filter.kind || filter.alive || filter.text || sort.key);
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

  return (
    <>
      <SearchToolbar
        page={page}
        count={count}
        filtersOpen={filtersOpen}
        setFiltersOpen={setFiltersOpen}
        hasFilters={hasFilters}
        view={view}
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
      {!count ? (
        <EmptyState
          note="Попробуйте другие условия отбора."
          reset={reset}
        />
      ) : null}
      <Fade change={view}>
        <div className="result-stack">
          {visibleGroups.map((group, index) => (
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
                card={view === "cards"}
                compact={compact}
              />
            </section>
          ))}
        </div>
      </Fade>
      {pages?.length > 1 && <ResultPagination pages={pages} />}
    </>
  );
});

import { useState } from "react";
import type { JSX } from "react";

import { CategorySection } from "@/features/catalog/components/Directory/components/CategorySection";
import type { DirectoryProps } from "@/features/catalog/components/Directory/types/directory-props.types";
import { EmptyState } from "@/shared/components/EmptyState";
import { Fade } from "@/shared/components/Fade";
import { SearchInput } from "@/shared/components/SearchInput";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";

export function Directory({ catalog }: DirectoryProps): JSX.Element {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("categories");
  const term = query.trim().toLocaleLowerCase("ru");

  const matches = (entry: { label: string }) =>
    entry.label.toLocaleLowerCase("ru").includes(term);

  const rows = catalog.rows
    .map((entry) =>
      matches(entry)
        ? {
            ...entry,
            force: false,
          }
        : {
            ...entry,
            items: entry.items.filter(matches),
            force: true,
          }
    )
    .filter((entry) => entry.items.length || matches(entry));
  const extra = catalog.extra
    .find((entry) => entry.label === tab)
    ?.items.filter(matches);

  return (
    <>
      <div className="toolbar">
        <h1>Категории</h1>
        <div className="catalog-query">
          <SearchInput
            label="Поиск по каталогу"
            placeholder={
              tab === "categories"
                ? "Категория, жанр или формат…"
                : "Поиск по названию…"
            }
            value={query}
            onChange={setQuery}
          />
        </div>
      </div>
      <Tabs
        value={tab}
        onValueChange={(nextTab) => {
          setTab(nextTab);
          setQuery("");
        }}
      >
        <TabsList className="h-auto max-w-full flex-wrap">
          <TabsTrigger value="categories">Разделы</TabsTrigger>
          {catalog.extra.map((section) => (
            <TabsTrigger
              key={section.label}
              value={section.label}
            >
              {section.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent
          value={tab}
          className="pt-3"
        >
          <Fade change={tab}>
            {(extra || rows).length ? (
              extra ? (
                <Card>
                  <CardContent>
                    <div className="taglinks">
                      {extra.map((item) => (
                        <Button
                          key={item.href}
                          variant="outline"
                          nativeButton={false}
                          render={<a href={item.href} />}
                        >
                          {item.label}
                        </Button>
                      ))}
                      <Button
                        variant="link"
                        nativeButton={false}
                        render={<a href="/torrent/139175/" />}
                      >
                        Условия участия
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="category-grid">
                  {rows.map((row) => (
                    <CategorySection
                      row={row}
                      key={row.id}
                      force={row.force}
                    />
                  ))}
                </div>
              )
            ) : (
              <EmptyState
                note="Попробуйте другое название."
                reset={() => setQuery("")}
              />
            )}
          </Fade>
        </TabsContent>
      </Tabs>
    </>
  );
}

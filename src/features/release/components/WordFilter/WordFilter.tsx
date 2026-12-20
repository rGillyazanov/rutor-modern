import { useState } from "react";
import { Input } from "@/shared/ui/input";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent } from "@/shared/ui/card";
import { EmptyState } from "@/shared/components/EmptyState";

export function WordFilter({ words }: { words: string[] }) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filtered = words.filter((word) => word.toLowerCase().includes(query));

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <h1>Запрещённые слова</h1>
      <p className="text-sm text-muted-foreground">
        Rutor запрещает эти слова, фразы и ссылки в описаниях раздач и
        комментариях.
      </p>
      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Input
              type="search"
              aria-label="Поиск по списку"
              placeholder="Найти слово или домен"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Badge
              variant="secondary"
              role="status"
            >
              {filtered.length} из {words.length}
            </Badge>
          </div>
          {filtered.length ? (
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((word) => (
                <li
                  className="min-w-0 rounded-md bg-muted/50 px-3 py-2 text-sm [overflow-wrap:anywhere]"
                  key={word}
                >
                  {word}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              note="Попробуйте другую часть слова."
              reset={() => setSearch("")}
            />
          )}
        </CardContent>
      </Card>
    </section>
  );
}

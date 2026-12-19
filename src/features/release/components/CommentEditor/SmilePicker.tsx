import { useQuery } from "@tanstack/react-query";
import { Smile } from "lucide-react";
import { useState, type JSX } from "react";

import { SmileIcon } from "@/features/release/components/BbGuide/SmileIcon";
import { loadSmiles } from "@/features/release/components/CommentEditor/lib/load-smiles";
import type { InsertText } from "@/features/release/components/CommentEditor/types/insert-text.types";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverTitle,
} from "@/shared/ui/popover";
import { Skeleton } from "@/shared/ui/skeleton";

export function SmilePicker({ insert }: { insert: InsertText }): JSX.Element {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data, isError, refetch } = useQuery({
    queryKey: ["rutor-smiles"],
    queryFn: loadSmiles,
    enabled: open,
    staleTime: 3600000,
    retry: false,
  });
  const matches = data?.filter((item) =>
    item.code.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
    >
      <Hint label="Смайлики">
        <PopoverTrigger
          render={
            <Button
              type="button"
              aria-label="Смайлики"
              size="icon-sm"
              variant="ghost"
            />
          }
        >
          <Smile />
        </PopoverTrigger>
      </Hint>
      <PopoverContent
        aria-label="Смайлики"
        className="w-[min(20rem,90vw)]"
        finalFocus={false}
      >
        <PopoverTitle className="sr-only">Смайлики</PopoverTitle>
        <Input
          aria-label="Найти смайлик"
          placeholder="Поиск по коду…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {isError ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
          >
            Загрузить смайлики снова
          </Button>
        ) : !matches ? (
          <Skeleton className="h-28" />
        ) : !matches.length ? (
          <p className="caption">Нет совпадений</p>
        ) : (
          <div className="grid max-h-52 grid-cols-7 gap-1 overflow-y-auto overscroll-contain p-1">
            {matches.map((item) => (
              <Button
                type="button"
                variant="ghost"
                key={item.code}
                aria-label={"Вставить " + item.code}
                title={item.code}
                size="icon"
                className="w-full min-w-0"
                onClick={() => {
                  insert(item.code);
                  setOpen(false);
                  setSearch("");
                }}
              >
                <SmileIcon item={item} />
              </Button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

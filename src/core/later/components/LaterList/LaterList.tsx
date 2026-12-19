import { ClockPlus } from "lucide-react";
import { useSyncExternalStore, useState, type JSX } from "react";

import { LaterButton } from "@/core/later/components/LaterButton";
import { laterStore } from "@/core/later/later-store";
import { isPopup } from "@/core/preferences/is-popup";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/shared/ui/empty";
import { Item, ItemContent, ItemTitle, ItemActions } from "@/shared/ui/item";
import { Separator } from "@/shared/ui/separator";

export function LaterList(): JSX.Element {
  const items = useSyncExternalStore(laterStore.subscribe, laterStore.getItems);
  const [limit, setLimit] = useState(30);
  return (
    <Card
      className={
        isPopup ? "later-list gap-0 py-0 ring-0" : "later-list min-w-0 gap-2"
      }
      size="sm"
    >
      {!isPopup && (
        <>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClockPlus className="size-4 text-muted-foreground" />
              <h2>Скачать позже</h2>
              <Badge variant="secondary">{items.length}</Badge>
            </CardTitle>
          </CardHeader>
          <Separator />
        </>
      )}
      <CardContent
        className={
          isPopup
            ? "flex h-64 [scrollbar-width:thin] flex-col divide-y overflow-y-auto overscroll-contain px-0"
            : "px-1.5"
        }
      >
        {items.length === 0 ? (
          <Empty className="p-2">
            <EmptyHeader className="gap-1">
              <EmptyTitle className="text-sm">Список пуст</EmptyTitle>
              <EmptyDescription className="text-xs">
                Нажмите «Скачать позже» у раздачи, чтобы сохранить её в этом
                браузере.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          items.slice(0, limit).map(({ id, title }) => {
            const href = "/torrent/" + id;
            return (
              <Item
                size="xs"
                className="flex-nowrap gap-2 hover:bg-muted"
                key={id}
              >
                <ItemContent className="min-w-0">
                  <ItemTitle className="line-clamp-none font-normal">
                    <a
                      className="[overflow-wrap:anywhere] hover:underline"
                      href={isPopup ? "https://rutor.info" + href : href}
                      target={isPopup ? "_blank" : undefined}
                      rel="noopener"
                    >
                      {title}
                    </a>
                  </ItemTitle>
                </ItemContent>
                <ItemActions>
                  <LaterButton
                    href={href}
                    title={title}
                  />
                </ItemActions>
              </Item>
            );
          })
        )}
        {items.length > limit && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => setLimit(limit + 30)}
          >
            Показать ещё
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

import { ClockPlus } from "@/shared/ui/icons";
import { useSyncExternalStore, useState, type JSX } from "react";

import { LaterButton } from "@/core/later/components/LaterButton";
import { laterStore } from "@/core/later/later-store";
import { isPopup } from "@/core/preferences/is-popup";
import { ProfileListCard } from "@/core/preferences/components/ProfileListCard";
import { Button } from "@/shared/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/shared/ui/empty";
import { Item, ItemContent, ItemTitle, ItemActions } from "@/shared/ui/item";

export function LaterList(): JSX.Element {
  const items = useSyncExternalStore(laterStore.subscribe, laterStore.getItems);
  const [limit, setLimit] = useState(30);
  return (
    <ProfileListCard
      className="later-list"
      title="Скачать позже"
      icon={ClockPlus}
      count={items.length}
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
    </ProfileListCard>
  );
}

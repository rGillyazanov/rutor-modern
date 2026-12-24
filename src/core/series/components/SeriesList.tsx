import { BellRing } from "@/shared/ui/icons";
import { useSyncExternalStore, type JSX } from "react";

import { isPopup } from "@/core/preferences/is-popup";
import { ProfileListCard } from "@/core/preferences/components/ProfileListCard";
import { SeriesButton } from "@/core/series/components/SeriesButton";
import { seriesStore } from "@/core/series/series-store";
import { readEpisode } from "@/core/series/read-episode";
import {
  Item,
  ItemContent,
  ItemTitle,
  ItemDescription,
} from "@/shared/ui/item";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/shared/ui/empty";

export function SeriesList(): JSX.Element {
  const items = useSyncExternalStore(
    seriesStore.subscribe,
    seriesStore.getItems
  );
  return (
    <ProfileListCard
      className="series-list"
      title="Отслеживание серий"
      icon={BellRing}
      count={items.length}
    >
      {!items.length ? (
        <Empty className="p-2">
          <EmptyHeader className="gap-1">
            <EmptyTitle className="text-sm">Нет подписок</EmptyTitle>
            <EmptyDescription className="text-xs">
              Нажмите «Следить за сериалом» в раздаче. Расширение проверяет
              новые серии раз в час.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        items.map(({ id, title, latest }) => {
          const { name, season, episode } = readEpisode(title);
          const href = "/torrent/" + latest;

          return (
            <Item
              size="xs"
              className="shrink-0 flex-nowrap gap-2 hover:bg-muted"
              key={id}
            >
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <a
                    href={isPopup ? "https://rutor.info" + href : href}
                    target={isPopup ? "_blank" : undefined}
                    rel="noopener"
                    className="line-clamp-2 [overflow-wrap:anywhere] hover:underline"
                  >
                    {name}
                  </a>
                </ItemTitle>
                <ItemDescription>
                  Сезон {season}
                  {episode ? " · Серия " + episode : " · Целиком"}
                </ItemDescription>
              </ItemContent>
              <SeriesButton
                id={id}
                title={title}
                compact
              />
            </Item>
          );
        })
      )}
    </ProfileListCard>
  );
}

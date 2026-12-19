import { useSyncExternalStore } from "react";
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
export function SeriesList() {
  const items = useSyncExternalStore(
    seriesStore.subscribe,
    seriesStore.getItems
  );
  return (
    <div className="flex h-64 [scrollbar-width:thin] flex-col divide-y overflow-y-auto overscroll-contain">
      {!items.length ? (
        <Empty className="p-2">
          <EmptyHeader>
            <EmptyTitle className="text-sm">Нет подписок</EmptyTitle>
            <EmptyDescription className="text-xs">
              Нажмите «Следить за сериалом» в раздаче. Проверка новых серий
              проходит раз в час.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        items.map(({ id, title, latest }) => {
          const { name, season, episode } = readEpisode(title);
          return (
            <Item
              size="xs"
              className="shrink-0 flex-nowrap"
              key={id}
            >
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <a
                    href={"https://rutor.info/torrent/" + latest}
                    target="_blank"
                    rel="noopener"
                    className="line-clamp-2 hover:underline"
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
    </div>
  );
}

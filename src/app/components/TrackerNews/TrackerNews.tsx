import { Newspaper } from "lucide-react";
import { ChevronRight, X } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { TrackerNewsProps } from "@/app/components/TrackerNews/types/tracker-news-props.types";
import { DateStamp } from "@/shared/components/DateStamp";
import { Hint } from "@/shared/components/Hint";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardHeader, CardTitle } from "@/shared/ui/card";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/shared/ui/item";

export function TrackerNews({
  page,
  host,
  setNewsOpen,
}: TrackerNewsProps): JSX.Element {
  return (
    <Card
      size="sm"
      id="tracker-news"
      role="region"
      aria-labelledby="news-heading"
    >
      <CardHeader>
        <Newspaper
          size={16}
          aria-hidden="true"
        />
        <CardTitle id="news-heading">Новости трекера</CardTitle>
        <Badge variant="secondary">{page.news.length}</Badge>
        <Hint label="Закрыть новости">
          <Button
            size="icon-sm"
            className="ms-auto"
            variant="ghost"
            aria-label="Закрыть новости"
            onClick={() => {
              setNewsOpen(false);
              host.shadowRoot
                .querySelector<HTMLElement>('[aria-controls="tracker-news"]')
                ?.focus({ preventScroll: true });
            }}
          >
            <X />
          </Button>
        </Hint>
      </CardHeader>
      <ItemGroup asList>
        {page.news.map((article) => (
          <li key={article.url}>
            <Item
              size="xs"
              render={<a href={article.url} />}
            >
              <ItemContent>
                <DateStamp value={article.date} />
              </ItemContent>
              <ItemTitle>{article.title}</ItemTitle>
              <ChevronRight
                size={15}
                aria-hidden="true"
              />
            </Item>
          </li>
        ))}
      </ItemGroup>
    </Card>
  );
}

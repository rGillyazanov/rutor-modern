import { CalendarDays, ChevronRight, LogOut } from "@/shared/ui/icons";
import type { JSX } from "react";

import { LaterList } from "@/core/later/components/LaterList";
import { ReleaseList } from "@/core/listing/components/ReleaseList";
import { SeriesList } from "@/core/series/components/SeriesList";
import { profileSections } from "@/features/account/contents/profile-sections";
import type { ProfilePageProps } from "@/features/account/pages/ProfilePage/types/profile-page-props.types";
import { DateStamp } from "@/shared/components/DateStamp";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/shared/ui/item";
import { Separator } from "@/shared/ui/separator";

const groups = [
  { title: "Раздачи", entries: ["uploads", "publications", "bookmarks"] },
  {
    title: "Комментарии",
    entries: ["comments", "upload_comments", "bookmark_comments"],
  },
] as const;

const publicLabels: Partial<Record<keyof typeof profileSections, string>> = {
  uploads: "Все раздачи",
  comments: "Комментарии пользователя",
  upload_comments: "Комментарии к раздачам",
};

export function ProfilePage({ profile }: ProfilePageProps): JSX.Element {
  const { publicPage, moderation } = profile;

  return (
    <section className="flex w-full max-w-4xl flex-col gap-5">
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="caption">
            {publicPage ? "Профиль пользователя" : "Мой профиль"}
          </span>
          {!publicPage && (
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<a href="/users.php?logout" />}
            >
              <LogOut data-icon="inline-start" />
              Выйти
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="min-w-0 [overflow-wrap:anywhere]">{profile.name}</h1>
          <Badge variant="secondary">{profile.rank}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
          <CalendarDays className="size-4" />
          На Rutor с <DateStamp value={profile.registered} />
        </div>
      </header>
      <div className="grid gap-4 empty:hidden md:grid-cols-2">
        {groups.map(({ title, entries }) => {
          const visible = entries.filter((entry) => profile.links[entry]);
          if (!visible.length) return null;

          return (
            <Card
              key={title}
              size="sm"
              className="min-w-0 gap-2"
            >
              <CardHeader>
                <CardTitle>
                  <h2>{title}</h2>
                </CardTitle>
              </CardHeader>
              <Separator />
              <CardContent className="px-1.5">
                <nav aria-label={title}>
                  {visible.map((key) => {
                    const { label, icon: Icon } = profileSections[key];
                    return (
                      <Item
                        key={key}
                        render={<a href={profile.links[key]} />}
                        size="xs"
                        className="flex-nowrap gap-3 hover:bg-muted"
                      >
                        <ItemMedia
                          variant="icon"
                          className="text-muted-foreground"
                        >
                          <Icon />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle className="line-clamp-none font-normal">
                            {publicPage ? (publicLabels[key] ?? label) : label}
                          </ItemTitle>
                        </ItemContent>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                      </Item>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {moderation.length > 0 && (
        <section className="related">
          <h2>
            На модерации <Badge variant="secondary">{moderation.length}</Badge>
          </h2>
          <ReleaseList
            rows={moderation}
            label="На модерации"
            compact
          />
        </section>
      )}
      {!publicPage && (
        <>
          <SeriesList />
          <LaterList />
        </>
      )}
    </section>
  );
}

import { CalendarDays, UsersRound } from "@/shared/ui/icons";
import { Avatar, AvatarImage, AvatarFallback } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import type { useMovie } from "@/core/movies/use-movie";
const date = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export function MovieAside({
  cast,
  season,
  episodes,
}: ReturnType<typeof useMovie>) {
  if (!cast.length && !episodes.length) return null;
  const next = episodes.find(
    (e) => e.firstAired.slice(0, 10) >= new Date().toISOString().slice(0, 10)
  );
  return (
    <aside className="movie-aside">
      {cast.length > 0 && (
        <section>
          <h2>
            <UsersRound />В ролях
          </h2>
          <ul className="movie-cast">
            {cast.slice(0, 10).map(({ name, href, photo }) => (
              <li key={href || name}>
                <a
                  href={href}
                  data-rm-movie=""
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Avatar className="h-[72px] w-[56px] overflow-hidden rounded-md bg-muted after:rounded-md">
                    {photo && (
                      <AvatarImage
                        alt=""
                        src={photo}
                        referrerPolicy="no-referrer"
                        className="aspect-auto rounded-none object-cover object-[center_25%]"
                      />
                    )}
                    <AvatarFallback className="rounded-none">
                      {name[0]}
                    </AvatarFallback>
                  </Avatar>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {episodes.length > 0 && (
        <section>
          <h2>
            <CalendarDays />
            Выход серий <Badge variant="secondary">{season} сезон</Badge>
          </h2>
          <ol className="episode-calendar">
            {episodes.map((e) => (
              <li
                key={e.number}
                aria-current={e === next ? "date" : undefined}
              >
                <span>{e.number} серия</span>
                <time dateTime={e.firstAired}>
                  {date.format(new Date(e.firstAired))}
                </time>
              </li>
            ))}
          </ol>
        </section>
      )}
    </aside>
  );
}

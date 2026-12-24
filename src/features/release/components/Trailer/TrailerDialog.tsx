import type { MovieMeta } from "@/core/movies/types/movie-meta.types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clapperboard, ExternalLink } from "@/shared/ui/icons";
import { useState, useCallback } from "react";
import { Badge } from "@/shared/ui/badge";
import type { Trailer } from "@/core/models/types/trailer.types";
import { resolveTrailer } from "@/features/release/components/Trailer/resolve-trailer";
import { KinopoiskPlayer } from "@/features/release/components/Trailer/KinopoiskPlayer";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";

export function TrailerDialog({ movie }: { movie: Trailer }) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(0);
  const skipKinopoisk = useCallback(() => setStart(1), []);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["trailer", movie, start],
    queryFn: ({ signal }) =>
      resolveTrailer(
        movie,
        signal,
        start,
        client.getQueryData<MovieMeta>(["cinemeta", movie])
      ),
    enabled: open,
    staleTime: 3600000,
    retry: false,
  });
  const external = data?.external;
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) setStart(0);
        setOpen(value);
      }}
    >
      <DialogTrigger
        render={
          <Button
            size="sm"
            variant="outline"
          />
        }
      >
        <Clapperboard />
        Трейлер
      </DialogTrigger>
      <DialogContent className="trailer">
        <DialogTitle className="flex items-center gap-2 pe-8">
          Трейлер {data && <Badge variant="secondary">{data.provider}</Badge>}
        </DialogTitle>
        <DialogDescription className="line-clamp-2">
          {movie.localized || movie.name} {movie.year}
        </DialogDescription>
        {isPending ? (
          <Skeleton
            className="aspect-video"
            aria-label="Ищем трейлер"
          />
        ) : data ? (
          open &&
          (data.provider === "Кинопоиск" ? (
            <KinopoiskPlayer
              src={data.src}
              fallback={skipKinopoisk}
            />
          ) : (
            <iframe
              className="aspect-video w-full rounded-lg bg-black"
              title="Трейлер"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation"
              src={data.src}
            />
          ))
        ) : (
          <p role="status">
            {isError ? "Не удалось загрузить трейлер." : "Трейлер не найден."}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          {data?.provider === "Кинопоиск" && (
            <Button
              size="sm"
              variant="ghost"
              onClick={skipKinopoisk}
            >
              Другой источник
            </Button>
          )}
          {data?.provider === "Cinemeta" && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setStart(2)}
            >
              Искать на YouTube
            </Button>
          )}
          {isError && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => refetch()}
            >
              Повторить
            </Button>
          )}
          {!isPending && (
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              role="link"
              render={
                <a
                  data-rm-trailer=""
                  href={
                    external ||
                    "https://www.youtube.com/results?search_query=" +
                      encodeURIComponent(
                        [
                          movie.localized || movie.name,
                          movie.year,
                          "русский трейлер",
                        ].join(" ")
                      )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              {external ? "Открыть в новой вкладке" : "Найти на YouTube"}
              <ExternalLink />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

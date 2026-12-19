import { useQuery } from "@tanstack/react-query";
import { Clapperboard, ExternalLink } from "lucide-react";
import { useState } from "react";
import type { Trailer } from "@/core/models/types/trailer.types";
import { lookupTrailer } from "@/features/release/components/Trailer/lookup-trailer";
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
  const [open, setOpen] = useState(false);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["trailer", movie],
    queryFn: ({ signal }) => lookupTrailer(movie, signal),
    enabled: open,
    staleTime: 3600000,
    retry: false,
  });
  const external = data
    ?.replace("www.youtube-nocookie.com/embed/", "www.youtube.com/watch?v=")
    .replace("/play/embed/", "/video/");
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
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
        <DialogTitle className="pe-8">Трейлер</DialogTitle>
        <DialogDescription className="line-clamp-2">
          {movie.name} {movie.year}
        </DialogDescription>
        {isPending ? (
          <Skeleton
            className="aspect-video"
            aria-label="Ищем трейлер"
          />
        ) : data ? (
          open && (
            <iframe
              className="aspect-video w-full rounded-lg bg-black"
              title="Трейлер"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation"
              src={data}
            />
          )
        ) : (
          <p role="status">
            {isError ? "Не удалось загрузить трейлер." : "Трейлер не найден."}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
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
                        [movie.name, movie.year, "трейлер"].join(" ")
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

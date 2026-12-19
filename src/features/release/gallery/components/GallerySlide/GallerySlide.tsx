import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { JSX } from "react";

import { getViewerUrl } from "@/core/media/get-viewer-url";
import type { GallerySlideProps } from "@/features/release/gallery/components/GallerySlide/types/gallery-slide-props.types";
import { Skeleton } from "@/shared/ui/skeleton";

export function GallerySlide({
  item,
  index,
  onReady,
  active,
}: GallerySlideProps): JSX.Element {
  const [failed, setFailed] = useState<string[]>([]);
  const [loaded, setLoaded] = useState("");
  const [thumbFailed, setThumbFailed] = useState(false);
  const viewer = getViewerUrl(item.original);
  const hasDirectLink =
    item.full !== item.thumb ||
    item.thumb === item.original ||
    (!viewer && !/\/thumbs?\//.test(item.thumb));
  const lookup = useQuery({
    queryKey: ["viewer-original", viewer],
    queryFn: async () => {
      const result = await chrome.runtime.sendMessage({
        type: "viewer-original",
        viewer,
      });

      return result || null;
    },
    // The carousel only mounts the current slide and its two neighbors.
    enabled: !!viewer && (!hasDirectLink || failed.includes(item.full)),
    retry: false,
    staleTime: viewer?.startsWith("https://fastpic.org/") ? 0 : Infinity,
    refetchOnWindowFocus: false,
  });
  const src =
    hasDirectLink && !failed.includes(item.full)
      ? item.full
      : lookup.data && !failed.includes(lookup.data)
        ? lookup.data
        : null;
  const pending = src
    ? loaded !== src
    : !!viewer && (lookup.isFetching || lookup.isPaused);
  const showFallback =
    active && !src && !pending && !failed.includes(item.thumb) && !thumbFailed;

  return (
    <div
      className="picture"
      aria-busy={pending}
    >
      {pending && <Skeleton className="slide-placeholder" />}
      {showFallback && (
        <img
          className="low-res"
          src={item.thumb}
          alt={"Превью " + (index + 1)}
          draggable={false}
          onError={() => setThumbFailed(true)}
        />
      )}
      {src && (
        <img
          key={src}
          className={pending ? "invisible" : undefined}
          fetchPriority={active ? "high" : "low"}
          decoding="async"
          draggable={false}
          src={src}
          alt={"Изображение " + (index + 1)}
          onLoad={() => {
            setLoaded(src);
            onReady(index, src);
          }}
          onError={() => setFailed((previous) => [...previous, src])}
        />
      )}
      {active && (pending || !src) && (
        <div
          role="status"
          className="preview-notice"
        >
          {pending
            ? "Загружаем оригинал…"
            : showFallback
              ? "Доступно только превью"
              : "Изображение недоступно"}
        </div>
      )}
    </div>
  );
}

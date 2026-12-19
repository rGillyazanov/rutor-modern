import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/shared/ui/skeleton";

export function KinopoiskPlayer({
  src,
  fallback,
}: {
  src: string;
  fallback: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(fallback, 10000);
    function listen(event: MessageEvent) {
      if (
        event.source !== frame.current?.contentWindow ||
        event.origin !== new URL(src).origin ||
        event.data?.type !== "rutor-trailer"
      )
        return;
      clearTimeout(timer);
      if (event.data.state === "ready") setReady(true);
      else fallback();
    }
    window.addEventListener("message", listen);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("message", listen);
    };
  }, [src, fallback]);
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
      <iframe
        className="size-full"
        ref={frame}
        allowFullScreen
        src={src}
        title="Трейлер с Кинопоиска"
        referrerPolicy="no-referrer"
      />
      {!ready && (
        <Skeleton
          className="absolute inset-0 size-full"
          aria-label="Загружаем трейлер с Кинопоиска"
        />
      )}
    </div>
  );
}

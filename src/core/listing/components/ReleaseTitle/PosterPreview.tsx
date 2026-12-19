import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { loadPoster } from "@/core/listing/services/load-poster";
import { Skeleton } from "@/shared/ui/skeleton";

export function PosterPreview({ url, name }: { url: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { data, isPending } = useQuery({
    queryKey: ["poster", url],
    queryFn: ({ signal }) => loadPoster(url, signal),
    retry: false,
    staleTime: 600000,
  });
  return (
    <div className="flex w-44 flex-col gap-1.5">
      {(isPending || data) && !failed && (
        <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-muted">
          {!loaded && <Skeleton className="absolute inset-0" />}
          {data && (
            <img
              src={data}
              alt=""
              referrerPolicy="no-referrer"
              className="relative size-full object-contain"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
            />
          )}
        </div>
      )}
      <span className="line-clamp-4">{name}</span>
    </div>
  );
}

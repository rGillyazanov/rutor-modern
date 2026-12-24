import { useCallback, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { PreviewSummary } from "@/core/listing/components/ReleaseTitle/PreviewSummary";
import { PreviewDetails } from "@/core/listing/components/ReleaseTitle/PreviewDetails";
import { DateStamp } from "@/shared/components/DateStamp";
import { ArrowRight } from "@/shared/ui/icons";
import { previewContext } from "@/core/listing/components/ReleaseTitle/preview-context";
import { loadPreview } from "@/core/listing/services/load-preview";
import { ReleaseActions } from "@/core/listing/components/ReleaseActions";
import type { ReleaseRow } from "@/core/models/types/release-row.types";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import {
  Sheet,
  SheetHeader,
  SheetContent,
  SheetDescription,
  SheetFooter,
} from "@/shared/ui/sheet";

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [row, select] = useState<ReleaseRow>();
  const [open, setOpen] = useState(false);
  const show = useCallback((item: ReleaseRow) => {
    select(item);
    setOpen(true);
  }, []);
  const preview = useQuery({
    queryKey: ["release-preview", row?.url],
    enabled: !!row,
    staleTime: 300000,
    retry: false,
    queryFn: ({ signal }) => loadPreview(row.url, signal, row.name),
  });
  const { cover, description } = preview.data ?? {};
  return (
    <previewContext.Provider value={show}>
      {children}
      <Sheet
        open={open}
        onOpenChange={setOpen}
        onOpenChangeComplete={(visible) => {
          if (!visible) select(undefined);
        }}
      >
        <SheetContent className="release-preview gap-0">
          {row && (
            <>
              <SheetHeader className="flex-row items-center justify-between border-b px-5 py-4 pr-14">
                <SheetDescription className="text-sm font-medium text-foreground">
                  О раздаче
                </SheetDescription>
                <span className="text-xs text-muted-foreground">
                  <DateStamp value={row.date} />
                </span>
              </SheetHeader>
              <section className="preview-scroll">
                <PreviewSummary
                  key={row.url}
                  row={row}
                  cover={cover}
                  movie={preview.data?.movie}
                  pending={preview.isPending}
                />
                {preview.isPending ? (
                  <div className="grid gap-3">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-5/6" />
                  </div>
                ) : preview.data ? (
                  <PreviewDetails description={description} />
                ) : (
                  <div role="status">
                    Не удалось загрузить описание.{" "}
                    <Button
                      variant="link"
                      onClick={() => preview.refetch()}
                    >
                      Повторить
                    </Button>
                  </div>
                )}
              </section>
              <SheetFooter className="flex-row flex-wrap items-center justify-between border-t px-5">
                <ReleaseActions release={row} />
                <Button
                  nativeButton={false}
                  render={<a href={row.url} />}
                >
                  Открыть раздачу <ArrowRight />
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </previewContext.Provider>
  );
}

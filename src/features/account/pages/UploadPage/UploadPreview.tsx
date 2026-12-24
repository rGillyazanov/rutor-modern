import { FilePenLine } from "lucide-react";
import { Eye } from "@/shared/ui/icons";
import { useLayoutEffect, useState, type JSX } from "react";

import type { UploadPreviewModel } from "@/features/account/pages/UploadPage/types/upload-preview.types";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/shared/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/ui/empty";

export function UploadPreview({
  preview,
}: {
  preview: UploadPreviewModel;
}): JSX.Element {
  const { source, title, sections, images, incomplete } = preview;
  const [original, setOriginal] = useState(false);
  const empty = !title && !sections.length && !images.length;

  useLayoutEffect(() => {
    source.setAttribute(
      "data-upload-preview",
      original ? "original" : "compact"
    );
    return () => source.removeAttribute("data-upload-preview");
  }, [source, original]);

  return (
    <Card
      className="upload-preview mt-4 min-w-0 gap-3 border bg-muted/40 ring-0"
      size="sm"
      role="region"
      aria-label="Предпросмотр раздачи"
    >
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Eye className="size-4 text-muted-foreground" />
            Предпросмотр
          </CardTitle>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={original}
            onClick={() => setOriginal(!original)}
          >
            {original ? "Компактный вид" : "Как на Rutor"}
          </Button>
        </div>
      </CardHeader>
      {!original && (
        <CardContent className="flex min-w-0 flex-col gap-3 [overflow-wrap:anywhere]">
          {empty ? (
            <Empty className="p-3">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FilePenLine />
                </EmptyMedia>
                <EmptyTitle>Заполните данные раздачи</EmptyTitle>
                <EmptyDescription>
                  Введите название и описание, затем нажмите «Предпросмотр» ещё
                  раз.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              {title && <h3 className="text-base font-semibold">{title}</h3>}
              {incomplete && (
                <Badge
                  variant="outline"
                  className="max-w-full whitespace-normal"
                >
                  В описании остались подсказки
                </Badge>
              )}
              <div className="flex flex-wrap items-start gap-4">
                {images.length > 0 && (
                  <div className="flex max-w-full flex-wrap gap-2 sm:w-36">
                    {images.map((url, i) => (
                      <img
                        key={url}
                        alt={i === 0 ? "Постер" : "Иллюстрация"}
                        src={url}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="max-h-60 max-w-full rounded-lg object-contain"
                      />
                    ))}
                  </div>
                )}
                <div className="min-w-0 flex-1 basis-56 divide-y">
                  {sections.map(({ id, title: caption, rows }) => (
                    <section
                      key={id}
                      className="py-3 first:pt-0 last:pb-0"
                    >
                      <h4 className="mb-2 text-sm font-semibold">{caption}</h4>
                      <dl className="flex flex-col gap-1.5">
                        {rows.map(({ id: rowId, label, value, href }) => (
                          <div
                            className="preview-row"
                            key={rowId}
                          >
                            {label && (
                              <dt className="text-muted-foreground">{label}</dt>
                            )}
                            <dd>
                              {href ? (
                                <a
                                  className="underline underline-offset-2"
                                  href={href}
                                >
                                  {value}
                                </a>
                              ) : (
                                value
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
}

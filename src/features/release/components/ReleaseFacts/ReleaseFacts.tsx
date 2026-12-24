import { ChevronDown, Folder } from "@/shared/ui/icons";
import { useState } from "react";
import type { JSX } from "react";

import { LaterButton } from "@/core/later/components/LaterButton";
import { EditAction } from "@/features/release/components/ReleaseEditor/EditAction";
import { TrailerDialog } from "@/features/release/components/Trailer/TrailerDialog";
import { SeriesButton } from "@/core/series/components/SeriesButton";
import { BookmarkAction } from "@/features/release/components/BookmarkAction";
import { DownloadLinks } from "@/features/release/components/DownloadLinks";
import { FileList } from "@/features/release/components/FileList";
import { DownloadTools } from "@/features/release/components/ReleaseFacts/components/DownloadTools";
import { ReleaseStatistic } from "@/features/release/components/ReleaseFacts/components/ReleaseStatistic";
import type { ReleaseFactsProps } from "@/features/release/components/ReleaseFacts/types/release-facts-props.types";
import { releaseFields } from "@/features/release/contents/release-fields";
import { DateStamp } from "@/shared/components/DateStamp";
import { Fade } from "@/shared/components/Fade";
import { parseTrackerDate } from "@/shared/lib/parse-tracker-date";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/ui/collapsible";

export function ReleaseFacts({ info, title }: ReleaseFactsProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const stats = Object.keys(releaseFields)
    .map((label) =>
      info.fields.find((field) => field.label === label && !field.interactive)
    )
    .filter(Boolean);
  const rest = info.fields.filter(
    (field) =>
      !stats.includes(field) &&
      !(field.label === "Категория" && info.category?.href) &&
      !field.bookmark
  );
  const bookmark = info.fields.find((field) => field.bookmark)?.bookmark;
  const files = info.files;

  return (
    <Card
      className="facts"
      size="sm"
    >
      <CardContent className="flex flex-col gap-3">
        <h2 className="sr-only">О раздаче</h2>
        <div className="facts-row">
          {!!stats.length && (
            <dl className="summary">
              {stats.map(({ label, display }) => (
                <ReleaseStatistic
                  key={label}
                  label={label}
                  display={display}
                />
              ))}
            </dl>
          )}
          {(info.download || info.magnet) && <DownloadLinks info={info} />}
        </div>
        {!!rest.length && (
          <dl className="metadata">
            {rest.map((field) => {
              const date =
                !field.interactive && parseTrackerDate(field.display);

              return (
                <div key={field.slot}>
                  <dt>{field.label === "Залил" ? "Автор" : field.label}</dt>
                  <dd>
                    {date ? (
                      <DateStamp value={field.display} />
                    ) : (
                      <slot name={field.slot} />
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </CardContent>
      <DownloadTools info={info}>
        <EditAction />
        {files && (
          <Collapsible
            className="contents"
            open={open}
            onOpenChange={(nextOpen) => {
              files.toggle?.();
              setOpen(nextOpen);
            }}
          >
            <CollapsibleTrigger
              render={
                <Button
                  size="sm"
                  variant="outline"
                />
              }
            >
              <Folder data-icon="inline-start" />
              {files.label}
              <ChevronDown data-icon="inline-end" />
            </CollapsibleTrigger>
            <CollapsibleContent
              className="order-last w-full"
              keepMounted
            >
              <Fade>
                {open &&
                  (files.path ? (
                    <FileList
                      path={files.path}
                      open={open}
                    />
                  ) : (
                    <slot name={files.slot} />
                  ))}
              </Fade>
            </CollapsibleContent>
          </Collapsible>
        )}
        {bookmark && <BookmarkAction id={bookmark} />}
        <LaterButton
          href={location.pathname}
          fallback={info.download}
          title={title}
          withText
        />
        {!info.poster && info.trailer && <TrailerDialog movie={info.trailer} />}
        <SeriesButton
          id={location.pathname.split("/")[2]}
          title={title}
        />
      </DownloadTools>
    </Card>
  );
}

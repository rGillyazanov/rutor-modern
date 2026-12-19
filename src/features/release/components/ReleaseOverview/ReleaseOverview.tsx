import type { JSX } from "react";

import { ReleaseList } from "@/core/listing/components/ReleaseList";
import { ReleaseFacts } from "@/features/release/components/ReleaseFacts";
import { DownloadTools } from "@/features/release/components/ReleaseOverview/components/DownloadTools";
import type { ReleaseOverviewProps } from "@/features/release/components/ReleaseOverview/types/release-overview-props.types";
import { RichSlot } from "@/features/release/components/RichSlot";
import { TrackerGuide } from "@/features/release/components/TrackerGuide";
import { ReleasePoster } from "@/features/release/gallery/components/ReleasePoster";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Separator } from "@/shared/ui/separator";

export function ReleaseOverview({
  info,
  title,
}: ReleaseOverviewProps): JSX.Element {
  return (
    <article className="release flex flex-col gap-4">
      <div className="release-heading">
        {info.category?.href && (
          <Button
            nativeButton={false}
            variant="link"
            size="sm"
            render={<a href={info.category.href} />}
          >
            {info.category.label}
          </Button>
        )}
        <h1>{title}</h1>
      </div>
      <Card>
        <DownloadTools info={info} />
        <Separator />
        <CardContent>
          {info.guide ? (
            <TrackerGuide groups={info.guide} />
          ) : (
            <div className="release-body">
              {info.poster && (
                <ReleasePoster
                  src={info.poster}
                  href={info.posterLink}
                />
              )}
              <div className="min-w-0">
                {info.leading && <slot name={info.leading} />}
                <RichSlot name={info.description} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <ReleaseFacts info={info} />
      {info.related.length > 0 && (
        <section className="related">
          <h2>
            {info.relatedTitle}{" "}
            <Badge variant="secondary">{info.related.length}</Badge>
          </h2>
          <ReleaseList
            rows={info.related}
            label={info.relatedTitle}
            compact
          />
        </section>
      )}
    </article>
  );
}

import { useEffect } from "react";
import { useMovie } from "@/core/movies/use-movie";
import { MovieRatings } from "@/core/movies/MovieRatings";
import { MovieAside } from "@/features/release/components/Movie/MovieAside";
import type { JSX } from "react";

import { ReleaseList } from "@/core/listing/components/ReleaseList";
import { DownloadLinks } from "@/features/release/components/DownloadLinks";
import { ReleaseFacts } from "@/features/release/components/ReleaseFacts";
import { TrailerDialog } from "@/features/release/components/Trailer/TrailerDialog";
import type { ReleaseOverviewProps } from "@/features/release/components/ReleaseOverview/types/release-overview-props.types";
import { RichSlot } from "@/features/release/components/RichSlot";
import { TrackerGuide } from "@/features/release/components/TrackerGuide";
import { ReleasePoster } from "@/features/release/gallery/components/ReleasePoster";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";

export function ReleaseOverview({
  info,
  title,
}: ReleaseOverviewProps): JSX.Element {
  const movie = useMovie(info.trailer);
  const sources = movie.scores.map((score) => score.label).join(" ");
  useEffect(() => {
    const description = document.querySelector("#rm-root .rm-description");
    description?.setAttribute("data-rm-ratings", sources);
    return () => description?.removeAttribute("data-rm-ratings");
  }, [sources]);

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
        <DownloadLinks
          info={info}
          iconOnly
        />
        <h1>{title}</h1>
      </div>
      <Card className={info.poster ? "overflow-clip" : undefined}>
        <CardContent>
          {info.guide ? (
            <TrackerGuide groups={info.guide} />
          ) : (
            <div className="release-body">
              {info.poster && (
                <figure className="poster-column">
                  <ReleasePoster
                    src={info.poster}
                    href={info.posterLink}
                  />
                  {info.trailer && <TrailerDialog movie={info.trailer} />}
                  <MovieRatings scores={movie.scores} />
                </figure>
              )}
              <div className="min-w-0">
                {info.leading && <slot name={info.leading} />}
                {!info.poster && <MovieRatings scores={movie.scores} />}
                <RichSlot name={info.description} />
              </div>
              <MovieAside {...movie} />
            </div>
          )}
        </CardContent>
      </Card>
      <ReleaseFacts
        info={info}
        title={title}
      />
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

import { useMovie } from "@/core/movies/use-movie";
import { MovieRatings } from "@/core/movies/MovieRatings";
import type { Trailer } from "@/core/models/types/trailer.types";
import { HardDrive } from "lucide-react";
import { ArrowDown, ArrowUp } from "@/shared/ui/icons";
import { useState } from "react";
import { categoryPresentation } from "@/core/contents/category-presentation";
import type { ReleaseRow } from "@/core/models/types/release-row.types";
import { Badge } from "@/shared/ui/badge";
import { Skeleton } from "@/shared/ui/skeleton";
import { SheetTitle } from "@/shared/ui/sheet";

export function PreviewSummary({
  row,
  cover,
  movie,
  pending,
}: {
  row: ReleaseRow;
  cover?: string;
  movie?: Trailer;
  pending: boolean;
}) {
  const { scores } = useMovie(movie);
  const [failed, setFailed] = useState(false);
  const [, category] = categoryPresentation[row.type];
  const [title, ...translated] = row.title.split(" / ");
  return (
    <>
      <div className="preview-hero">
        {pending ? (
          <Skeleton className="preview-cover" />
        ) : cover && !failed ? (
          <img
            src={cover}
            alt=""
            className="preview-cover"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
          />
        ) : null}
        <div className="min-w-0">
          <p className="mb-2 text-xs text-muted-foreground">
            {category}
            {row.year && " · " + row.year}
          </p>
          <SheetTitle className="text-xl leading-tight font-semibold tracking-tight">
            {title}
          </SheetTitle>
          {translated.length > 0 && (
            <p className="mt-1 text-sm text-muted-foreground">
              {translated.join(" / ")}
            </p>
          )}
          {row.badges.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {row.badges.map((b) => (
                <Badge
                  key={b}
                  variant="secondary"
                >
                  {b}
                </Badge>
              ))}
            </div>
          )}
          {row.detail && (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {row.detail}
            </p>
          )}
          <MovieRatings scores={scores} />
        </div>
      </div>
      <dl className="preview-stats">
        <div>
          <dt>
            <HardDrive />
            Размер
          </dt>
          <dd>{row.size}</dd>
        </div>
        <div>
          <dt>
            <ArrowUp className="seeds" />
            Раздают
          </dt>
          <dd>{row.seeds}</dd>
        </div>
        <div>
          <dt>
            <ArrowDown className="leeches" />
            Качают
          </dt>
          <dd>{row.leeches}</dd>
        </div>
      </dl>
    </>
  );
}

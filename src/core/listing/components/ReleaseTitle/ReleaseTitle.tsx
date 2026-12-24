import { useContext } from "react";
import { Eye, MessageSquare } from "@/shared/ui/icons";
import type { JSX } from "react";

import { categoryPresentation } from "@/core/contents/category-presentation";
import type { ReleaseTitleProps } from "@/core/listing/components/ReleaseTitle/types/release-title-props.types";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { previewContext } from "@/core/listing/components/ReleaseTitle/preview-context";

export function ReleaseTitle({ release }: ReleaseTitleProps): JSX.Element {
  const preview = useContext(previewContext);
  const [, label] = categoryPresentation[release.type];

  return (
    <div className="identity">
      <Button
        variant="outline"
        size="icon-sm"
        className="preview-trigger"
        aria-label={"О раздаче «" + release.name + "»"}
        onClick={() => preview(release)}
      >
        <Eye />
      </Button>
      <div className="min-w-0">
        <a
          href={release.url}
          aria-label={release.name}
          className="entrytitle"
        >
          {release.title}
        </a>
        <div className="meta">
          <span>{label}</span>
          {release.year && <span>· {release.year}</span>}
          {release.badges.map((badge) => (
            <Badge
              key={badge}
              variant="secondary"
            >
              {badge}
            </Badge>
          ))}
          {release.detail && <span className="suffix">{release.detail}</span>}
          {release.comments && (
            <Badge
              variant="outline"
              aria-label={"Комментариев " + release.comments}
              className="comment-count"
            >
              <MessageSquare />
              {release.comments}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}

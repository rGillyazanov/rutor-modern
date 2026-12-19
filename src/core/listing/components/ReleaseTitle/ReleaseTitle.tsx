import { MessageSquare } from "lucide-react";
import type { JSX } from "react";

import { categoryPresentation } from "@/core/contents/category-presentation";
import type { ReleaseTitleProps } from "@/core/listing/components/ReleaseTitle/types/release-title-props.types";
import { Badge } from "@/shared/ui/badge";
import { ItemMedia } from "@/shared/ui/item";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/shared/ui/tooltip";
import { PosterPreview } from "@/core/listing/components/ReleaseTitle/PosterPreview";

export function ReleaseTitle({ release }: ReleaseTitleProps): JSX.Element {
  const [Icon, label] = categoryPresentation[release.type];

  return (
    <div className="identity">
      <ItemMedia variant="icon">
        <Icon />
      </ItemMedia>
      <div className="min-w-0">
        <Tooltip>
          <TooltipTrigger
            delay={440}
            render={
              <a
                href={release.url}
                aria-label={release.name}
                className="entrytitle"
              />
            }
          >
            {release.title}
          </TooltipTrigger>
          <TooltipContent
            side="right"
            sideOffset={10}
            className="rounded-lg bg-popover p-2 text-popover-foreground shadow-lg ring-1 ring-border [&>[aria-hidden]]:hidden"
          >
            <PosterPreview
              url={release.url}
              name={release.name}
            />
          </TooltipContent>
        </Tooltip>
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

import { Star } from "lucide-react";
import React from "react";
import type { JSX } from "react";

import type { CommentProps } from "@/features/release/components/Comments/components/Comment/types/comment-props.types";
import { RichSlot } from "@/features/release/components/RichSlot";
import { DateStamp } from "@/shared/components/DateStamp";
import { Avatar, AvatarFallback } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/shared/ui/item";
import { Separator } from "@/shared/ui/separator";

export const Comment = React.memo(function Comment({
  comment,
  position,
}: CommentProps): JSX.Element {
  return (
    <React.Fragment key={comment.id || position}>
      {position > 0 && <Separator />}
      <Item
        render={<article />}
        className="message"
        data-comment={comment.id}
      >
        <ItemMedia aria-hidden="true">
          <Avatar>
            <AvatarFallback>
              {comment.author?.slice(0, 1).toUpperCase() || "?"}
            </AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          {comment.href && (
            <ItemTitle>
              <a href={comment.href}>{comment.title}</a>
            </ItemTitle>
          )}
          <div className="byline">
            <strong>
              {comment.authorURL ? (
                <a href={comment.authorURL}>{comment.author}</a>
              ) : (
                comment.author
              )}
            </strong>
            <span className="caption">
              <DateStamp value={comment.date} />
            </span>
            {comment.rating && (
              <Badge variant="secondary">
                <Star data-icon="inline-start" />
                {comment.rating}
              </Badge>
            )}
            {comment.extras && <slot name={comment.extras} />}
          </div>
          <RichSlot name={comment.body} />
        </ItemContent>
      </Item>
    </React.Fragment>
  );
});

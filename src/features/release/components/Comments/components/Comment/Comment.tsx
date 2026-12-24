import { Quote } from "lucide-react";
import { Star, Clock3, Pencil, Trash2 } from "@/shared/ui/icons";
import { ReplyContext } from "@/features/release/components/Comments/ReplyContext";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";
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
  const reply = React.useContext(ReplyContext);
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
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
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
                <Badge
                  variant="secondary"
                  aria-label={"Оценка " + comment.rating + " из 10"}
                  className="tabular-nums"
                >
                  <Star data-icon="inline-start" />
                  {comment.rating}
                </Badge>
              )}
              {comment.pending && (
                <Badge
                  variant="outline"
                  className="moderation"
                >
                  <Clock3 />
                  На проверке
                </Badge>
              )}
            </div>
            <div className="ms-auto flex items-center gap-0.5 text-muted-foreground">
              {comment.extras && <slot name={comment.extras} />}
              {reply && !comment.pending && (
                <Hint label="Ответить с цитатой">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={"Цитировать " + comment.author}
                    onClick={() => reply(comment.quote())}
                  >
                    <Quote />
                  </Button>
                </Hint>
              )}
              {comment.edit && (
                <Hint label="Редактировать">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    nativeButton={false}
                    role="link"
                    aria-label="Редактировать комментарий"
                    render={<a href={comment.edit} />}
                  >
                    <Pencil />
                  </Button>
                </Hint>
              )}
              {comment.remove && (
                <Hint label="Удалить">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Удалить комментарий"
                    className="hover:text-destructive"
                    onClick={comment.remove}
                  >
                    <Trash2 />
                  </Button>
                </Hint>
              )}
            </div>
          </div>
          {comment.pending ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Комментарий появится после одобрения модератором.
            </p>
          ) : (
            <RichSlot name={comment.body} />
          )}
        </ItemContent>
      </Item>
    </React.Fragment>
  );
});

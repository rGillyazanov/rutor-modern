import { MessageSquare } from "@/shared/ui/icons";
import { useRef, useState, type JSX } from "react";
import { ReplyContext } from "@/features/release/components/Comments/ReplyContext";

import { InlineComment } from "@/features/release/components/CommentEditor/InlineComment";
import { CommentThread } from "@/features/release/components/Comments/components/CommentThread";
import type { CommentsProps } from "@/features/release/components/Comments/types/comments-props.types";
import { EmptyState } from "@/shared/components/EmptyState";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { ItemGroup } from "@/shared/ui/item";

export function Comments({ page }: CommentsProps): JSX.Element {
  const messages = page.messages;
  const form = useRef<HTMLDivElement>(null);
  const [reply, setReply] = useState<{ text: string }>();
  function quote(text: string) {
    setReply({ text });
    form.current.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section className="discussion">
      <div className="toolbar">
        {page.info ? (
          <h2>
            Комментарии <Badge variant="secondary">{messages.length}</Badge>
          </h2>
        ) : (
          <h1>{page.section ? page.title : "Последние комментарии"}</h1>
        )}
        {page.write && (
          <Button
            onClick={() => {
              const target = form.current;
              target.scrollIntoView({
                block: "start",
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
              (
                target.querySelector<HTMLElement>("#comment-text") ?? target
              ).focus({ preventScroll: true });
            }}
            variant="outline"
          >
            <MessageSquare data-icon="inline-start" />
            Написать комментарий
          </Button>
        )}
      </div>
      {page.write && (
        <div
          ref={form}
          tabIndex={-1}
          className="scroll-mt-20 outline-none"
        >
          <InlineComment
            url={page.write}
            reply={reply}
          />
        </div>
      )}
      {!messages.length && page.write ? (
        <p className="text-sm text-muted-foreground">
          Комментариев пока нет. Начните обсуждение.
        </p>
      ) : !messages.length ? (
        <EmptyState
          title="Комментариев пока нет"
          note="Загляните позже."
        />
      ) : (
        <Card className="messages">
          <CardContent>
            <ItemGroup
              role="group"
              aria-label="Комментарии"
            >
              <ReplyContext.Provider value={page.write ? quote : null}>
                <CommentThread messages={messages} />
              </ReplyContext.Provider>
            </ItemGroup>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

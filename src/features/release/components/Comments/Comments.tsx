import { MessageSquare } from "lucide-react";
import type { JSX } from "react";

import { CommentThread } from "@/features/release/components/Comments/components/CommentThread";
import type { CommentsProps } from "@/features/release/components/Comments/types/comments-props.types";
import { EmptyState } from "@/shared/components/EmptyState";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { ItemGroup } from "@/shared/ui/item";

export function Comments({ page }: CommentsProps): JSX.Element {
  const messages = page.messages;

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
            nativeButton={false}
            render={<a href={page.write} />}
            variant="outline"
          >
            <MessageSquare data-icon="inline-start" />
            Написать комментарий
          </Button>
        )}
      </div>
      {!messages.length ? (
        <EmptyState
          title="Комментариев пока нет"
          note={
            page.write ? "Вы можете начать обсуждение." : "Загляните позже."
          }
        />
      ) : (
        <Card className="messages">
          <CardContent>
            <ItemGroup
              role="group"
              aria-label="Комментарии"
            >
              <CommentThread messages={messages} />
            </ItemGroup>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

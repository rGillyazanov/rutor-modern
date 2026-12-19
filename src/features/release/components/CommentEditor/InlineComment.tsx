import { useQuery } from "@tanstack/react-query";
import { useRef, useState, useEffect, type JSX } from "react";

import { CommentEditor } from "@/features/release/components/CommentEditor/CommentEditor";
import { loadCommentForm } from "@/features/release/components/CommentEditor/lib/load-comment-form";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";

export function InlineComment({
  url,
  reply,
}: {
  url: string;
  reply?: { text: string };
}): JSX.Element {
  const target = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "450px" }
    );
    observer.observe(target.current);
    return () => observer.disconnect();
  }, []);

  const { data, isError, refetch } = useQuery({
    queryKey: ["comment-form", url],
    queryFn: ({ signal }) => loadCommentForm(url, signal),
    enabled: visible || !!reply,
    staleTime: Infinity,
    structuralSharing: false,
    gcTime: 0,
    retry: false,
  });
  return (
    <div
      ref={target}
      className="min-w-0"
    >
      {isError ? (
        <Button
          variant="outline"
          onClick={() => refetch()}
        >
          Повторить загрузку формы
        </Button>
      ) : !data ? (
        <Skeleton
          className="h-36 w-full"
          aria-label="Загружаем форму комментария"
        />
      ) : data === "unavailable" ? (
        <p
          className="text-sm text-muted-foreground"
          role="status"
        >
          Для этой раздачи форма комментария недоступна.
        </p>
      ) : data === "login" ? (
        <Button
          variant="outline"
          nativeButton={false}
          role="link"
          render={<a href="/users.php" />}
        >
          Войти, чтобы комментировать
        </Button>
      ) : (
        <CommentEditor
          model={data}
          reply={reply}
          inline
        />
      )}
    </div>
  );
}

import { useMutation } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck } from "@/shared/ui/icons";
import type { JSX } from "react";

import { addBookmark } from "@/features/release/api/add-bookmark";
import type { BookmarkActionProps } from "@/features/release/components/BookmarkAction/types/bookmark-action-props.types";
import { Button } from "@/shared/ui/button";

export function BookmarkAction({ id }: BookmarkActionProps): JSX.Element {
  const bookmark = useMutation({
    retry: false,
    mutationFn: () => addBookmark(id),
  });
  const isSaved = ["2", "3"].includes(bookmark.data);

  if (bookmark.data === "0") {
    return (
      <Button
        size="sm"
        variant="outline"
        nativeButton={false}
        render={<a href="/users.php" />}
      >
        Войдите для закладок
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={bookmark.isPending || isSaved || bookmark.data === "5"}
      onClick={() => bookmark.mutate()}
    >
      {isSaved ? (
        <BookmarkCheck data-icon="inline-start" />
      ) : (
        <Bookmark data-icon="inline-start" />
      )}
      <span aria-live="polite">
        {isSaved
          ? "В закладках"
          : bookmark.isPending
            ? "Сохраняем…"
            : bookmark.isError
              ? "Ошибка. Повторить"
              : bookmark.data === "5"
                ? "Лимит закладок"
                : "В закладки"}
      </span>
    </Button>
  );
}

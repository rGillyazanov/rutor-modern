import React from "react";
import { useRef, useState } from "react";
import type { JSX } from "react";

import { Comment } from "@/features/release/components/Comments/components/Comment";
import type { CommentThreadProps } from "@/features/release/components/Comments/components/CommentThread/types/comment-thread-props.types";
import { Button } from "@/shared/ui/button";

export function CommentThread({ messages }: CommentThreadProps): JSX.Element {
  const batchSize = 40;
  const anchor = useRef(null);
  const findHashIndex = React.useCallback(
    () =>
      messages.findIndex(
        (message) => message.id && "#" + message.id === location.hash
      ),
    [messages]
  );
  const [count, setCount] = useState(() =>
    Math.max(batchSize, findHashIndex() + 1)
  );
  const [target, setTarget] = useState(findHashIndex);

  React.useLayoutEffect(() => {
    if (target < 0) {
      return;
    }

    const comment = document
      .querySelector("#rm-root")
      ?.shadowRoot?.querySelector(
        '[data-comment="' + messages[target].id + '"]'
      );

    if (!comment) {
      return;
    }

    // Off-screen comments use estimated heights until the browser lays them out.
    const align = () =>
      comment.scrollIntoView({
        block: "center",
        behavior: "instant",
      });

    const observer = new ResizeObserver(align);

    observer.observe(comment.parentElement);
    align();

    // Stop following layout changes before later user scrolling or media loads.
    const timer = window.setTimeout(() => observer.disconnect(), 250);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [messages, target]);

  const showMore = React.useCallback(
    () => setCount((current) => current + batchSize),
    []
  );

  React.useEffect(() => {
    if (count >= messages.length || !anchor.current) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          showMore();
        }
      },
      { rootMargin: "700px" }
    );

    observer.observe(anchor.current);

    return () => observer.disconnect();
  }, [count, showMore, messages.length]);
  React.useEffect(() => {
    const handleFind = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
        setCount(messages.length);
      }
    };

    const handleHashChange = (): void => {
      const position = findHashIndex();

      setTarget(position);

      if (position >= 0) {
        setCount((current) => Math.max(current, position + 1));
      }
    };

    window.addEventListener("keydown", handleFind);
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("keydown", handleFind);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [messages, findHashIndex]);

  return (
    <>
      {messages.slice(0, count).map((message, position) => (
        <Comment
          key={message.id || position}
          comment={message}
          position={position}
        />
      ))}
      {messages.length > count && (
        <Button
          ref={anchor}
          variant="outline"
          onClick={showMore}
        >
          Показать ещё комментарии
        </Button>
      )}
    </>
  );
}

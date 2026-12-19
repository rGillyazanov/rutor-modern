import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { PlainTextPlugin } from "@lexical/react/LexicalPlainTextPlugin";
import { $getRoot } from "lexical";
import { useEffect, type JSX } from "react";

import { FormatBar } from "@/features/release/components/CommentEditor/FormatBar";
import { insertText } from "@/features/release/components/CommentEditor/lib/insert-text";
import type { CommentBodyProps } from "@/features/release/components/CommentEditor/types/comment-body-props.types";

export function CommentBody({
  update,
  reply,
}: Pick<CommentBodyProps, "update" | "reply">): JSX.Element {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    if (!reply) return;
    editor.update(() => {
      const root = $getRoot();
      root
        .selectEnd()
        .insertRawText((root.getTextContent() ? "\n" : "") + reply.text);
    });
    editor.focus();
  }, [reply, editor]);
  function insert(prefix: string, suffix?: string) {
    editor.update(() => insertText(prefix, suffix));
  }
  return (
    <div className="overflow-hidden rounded-lg border border-input focus-within:ring-2 focus-within:ring-ring/40">
      <FormatBar insert={insert} />
      <div className="relative">
        <PlainTextPlugin
          contentEditable={
            <ContentEditable
              id="comment-text"
              aria-label="Комментарий"
              aria-multiline="true"
              className="max-h-96 min-h-36 overflow-auto p-3 text-sm leading-relaxed [overflow-wrap:anywhere] outline-none"
            />
          }
          placeholder={
            <p className="pointer-events-none absolute top-3 right-3 left-3 text-sm text-muted-foreground">
              Поделитесь впечатлениями о раздаче…
            </p>
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
      </div>
      <OnChangePlugin
        ignoreSelectionChange
        onChange={(state) =>
          state.read(() => update($getRoot().getTextContent()))
        }
      />
      <HistoryPlugin />
    </div>
  );
}

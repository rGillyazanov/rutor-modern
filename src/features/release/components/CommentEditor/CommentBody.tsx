import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { PlainTextPlugin } from "@lexical/react/LexicalPlainTextPlugin";
import { BbNode } from "@/features/release/components/CommentEditor/lib/bb-node";
import { parseBb } from "@/features/release/components/CommentEditor/lib/parse-bb";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { writeBb } from "@/features/release/components/CommentEditor/lib/write-bb";
import { useEffectEvent, useState } from "react";
import { $getRoot, $createParagraphNode, TextNode } from "lexical";
import { useEffect, type JSX } from "react";

import { FormatBar } from "@/features/release/components/CommentEditor/FormatBar";
import { insertText } from "@/features/release/components/CommentEditor/lib/insert-text";
import type { CommentBodyProps } from "@/features/release/components/CommentEditor/types/comment-body-props.types";

export function CommentBody({
  initial,
  update,
  reply,
}: CommentBodyProps): JSX.Element {
  const [editor] = useLexicalComposerContext();

  const [code, toggle] = useState(false);
  useEffect(
    () =>
      editor.registerNodeTransform(TextNode, (node) => {
        const text = node.getTextContent();
        if (!text.includes("[/")) return;
        const parts = parseBb(text);
        if (!parts.some((part) => part instanceof BbNode)) return;
        for (const part of parts) node.insertBefore(part);
        node.remove();
      }),
    [editor]
  );
  function showVisual(source: string) {
    editor.update(() => {
      const line = $createParagraphNode().append(...parseBb(source));
      $getRoot().clear().append(line);
      line.selectEnd();
    });
    toggle(false);
  }
  const appendQuote = useEffectEvent(() => {
    if (!reply) return;
    const source = initial + (initial ? "\n" : "") + reply.text;
    showVisual(source);
    editor.focus();
  });
  useEffect(() => {
    if (reply) appendQuote();
  }, [reply]);
  function insert(prefix: string, suffix?: string) {
    editor.update(() => insertText(prefix, suffix));
  }
  return (
    <div className="overflow-hidden rounded-lg border border-input focus-within:ring-2 focus-within:ring-ring/40">
      <div className="flex flex-wrap items-center border-b bg-muted/40">
        {!code && <FormatBar insert={insert} />}
        <Button
          type="button"
          className="my-1 mr-2 ml-auto"
          size="sm"
          variant={code ? "secondary" : "ghost"}
          aria-pressed={code}
          onClick={() => (code ? showVisual(initial) : toggle(true))}
        >
          BB-код
        </Button>
      </div>
      {code && (
        <Textarea
          aria-label="BB-код комментария"
          className="min-h-36 font-mono"
          value={initial}
          onChange={(e) => update(e.target.value)}
        />
      )}
      <div
        className="relative"
        hidden={code}
      >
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
        onChange={(state) => state.read(() => update(writeBb()))}
      />
      <HistoryPlugin />
    </div>
  );
}

import { useEffect, useEffectEvent, useRef, useState, type JSX } from "react";
import {
  $getSelection,
  $isRangeSelection,
  $setSelection,
  type RangeSelection,
} from "lexical";
import { insertCode } from "@/features/release/components/CommentEditor/lib/insert-code";
import { replaceSmiles } from "@/features/release/components/CommentEditor/lib/replace-smiles";
import { useSmiles } from "@/features/release/components/CommentEditor/use-smiles";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { PlainTextPlugin } from "@lexical/react/LexicalPlainTextPlugin";

import { parseBb } from "@/features/release/components/CommentEditor/lib/parse-bb";

import { Textarea } from "@/shared/ui/textarea";
import { writeBb } from "@/features/release/components/CommentEditor/lib/write-bb";

import { $getRoot, $createParagraphNode, TextNode } from "lexical";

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
  const area = useRef<HTMLTextAreaElement>(null);
  const saved = useRef<RangeSelection | null>(null);
  const smiles = useSmiles(initial);
  useEffect(
    () =>
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) saved.current = selection.clone();
        });
      }),
    [editor]
  );
  useEffect(
    () =>
      editor.registerNodeTransform(TextNode, (node) =>
        replaceSmiles(node, smiles)
      ),
    [editor, smiles]
  );
  useEffect(
    () =>
      editor.registerNodeTransform(TextNode, (node) => {
        const text = node.getTextContent();
        if (!text.includes("[/")) return;
        const parts = parseBb(text);
        if (parts.every((part) => part instanceof TextNode)) return;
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
    if (code) {
      update(insertCode(area.current, prefix, suffix));
      return;
    }
    editor.update(() => {
      if (saved.current) $setSelection(saved.current.clone());
      insertText(prefix, suffix);
    });
  }

  function selection() {
    if (code)
      return area.current.value.slice(
        area.current.selectionStart,
        area.current.selectionEnd
      );
    return editor
      .getEditorState()
      .read(() => saved.current?.getTextContent() ?? "");
  }
  return (
    <div className="overflow-hidden rounded-lg border border-input focus-within:ring-2 focus-within:ring-ring/40">
      <div className="flex flex-wrap items-center border-b bg-muted/40">
        <FormatBar
          insert={insert}
          selection={selection}
          code={code}
          onToggle={() => (code ? showVisual(initial) : toggle(true))}
        />
      </div>
      {code && (
        <Textarea
          ref={area}
          autoFocus
          aria-label="BB-код комментария"
          className="max-h-96 min-h-36 rounded-none border-0 p-3 font-mono text-sm leading-relaxed shadow-none focus-visible:ring-0"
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
        onChange={(state) => {
          if (!code) state.read(() => update(writeBb()));
        }}
      />
      <HistoryPlugin />
    </div>
  );
}

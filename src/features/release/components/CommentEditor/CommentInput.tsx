import { InlineAsset } from "@/features/release/components/CommentEditor/lib/inline-asset";
import { BbNode } from "@/features/release/components/CommentEditor/lib/bb-node";
import { parseBb } from "@/features/release/components/CommentEditor/lib/parse-bb";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { $createParagraphNode, $getRoot } from "lexical";
import { useState, type JSX } from "react";

import { CommentBody } from "@/features/release/components/CommentEditor/CommentBody";
import type { CommentBodyProps } from "@/features/release/components/CommentEditor/types/comment-body-props.types";
import { Textarea } from "@/shared/ui/textarea";

export function CommentInput({
  initial,
  reply,
  update,
}: CommentBodyProps): JSX.Element {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <Textarea
        aria-label="Комментарий"
        id="comment-text"
        defaultValue={initial}
        onChange={(event) => update(event.target.value)}
      />
    );
  return (
    <LexicalComposer
      initialConfig={{
        nodes: [BbNode, InlineAsset],
        namespace: "RutorComment",
        onError: () => setFailed(true),
        editorState: () => {
          const line = $createParagraphNode();
          if (initial) line.append(...parseBb(initial));
          $getRoot().append(line);
        },
      }}
    >
      <CommentBody
        initial={initial}
        update={update}
        reply={reply}
      />
    </LexicalComposer>
  );
}

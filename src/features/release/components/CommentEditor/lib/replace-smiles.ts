import type { TextNode } from "lexical";

import { BbNode } from "@/features/release/components/CommentEditor/lib/bb-node";
import { InlineAsset } from "@/features/release/components/CommentEditor/lib/inline-asset";
import type { useSmiles } from "@/features/release/components/CommentEditor/use-smiles";

export function replaceSmiles(
  node: TextNode,
  { pattern, items }: ReturnType<typeof useSmiles>
) {
  if (
    !pattern ||
    node
      .getParents()
      .some(
        (parent) =>
          parent instanceof BbNode && ["pre", "url", "img"].includes(parent.tag)
      )
  )
    return;
  const text = node.getTextContent();
  const matches = Array.from(text.matchAll(pattern));
  if (!matches.length) return;
  const offsets = matches.flatMap((match) => [
    match.index,
    match.index + match[0].length,
  ]);
  for (const part of node.splitText(...offsets)) {
    const item = items.get(part.getTextContent());
    if (item?.image)
      part.replace(new InlineAsset(item.image, item.code, "smile"));
  }
}

import { $createTextNode, type LexicalNode } from "lexical";
import { BbNode } from "@/features/release/components/CommentEditor/lib/bb-node";

export function parseBb(text: string): LexicalNode[] {
  const root: LexicalNode[] = [];
  const stack: { node: BbNode; start: number }[] = [];
  const append = (child: LexicalNode) => {
    if (stack.length) stack.at(-1).node.append(child);
    else root.push(child);
  };
  let offset = 0;
  function flush(end: number) {
    if (end > offset) append($createTextNode(text.slice(offset, end)));
  }
  for (const match of text.matchAll(
    /\[(\/?)(b|i|u|color|url|img|quote|ul|pre|hide|screens|\*)(?:=([^\]\n]{1,256}))?\]/gi
  )) {
    const [, close, tag, value] = match;
    const key = tag.toLowerCase();
    const parent = stack.at(-1)?.node.tag;
    if (
      (close && parent !== key) ||
      (!close && stack.length >= 32) ||
      (key === "*" && parent !== "ul")
    )
      continue;
    flush(match.index);
    offset = match.index + match[0].length;
    if (close) append(stack.pop().node);
    else if (key === "*") {
      if (stack.at(-1).node.getChildrenSize()) append($createTextNode("• "));
    } else stack.push({ node: new BbNode(key, value), start: match.index });
  }
  if (stack.length) root.push($createTextNode(text.slice(stack[0].start)));
  else flush(text.length);
  return root;
}

import { parseBb } from "@/features/release/components/CommentEditor/lib/parse-bb";
import { BbNode } from "@/features/release/components/CommentEditor/lib/bb-node";
import {
  $createTextNode,
  $isTextNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
} from "lexical";

// Preserve selection across toolbar clicks so successive marks can be combined.
export function insertText(prefix: string, suffix = ""): void {
  const current = $getSelection();
  const range = $isRangeSelection(current) ? current : $getRoot().selectEnd();
  if (!suffix) {
    if (prefix.startsWith("[")) {
      const nodes = parseBb(prefix);
      range.insertNodes(nodes);
      nodes.at(-1).selectNext();
    } else range.insertText(prefix);
    return;
  }
  const [tag, value] = prefix.slice(1, prefix.indexOf("]")).split("=");

  const selected = range.isCollapsed()
    ? []
    : range.extract().filter($isTextNode);
  if (!selected.length) {
    const wrapper = new BbNode(tag, value);
    const placeholder = $createTextNode("\u200b");
    wrapper.append(placeholder);
    range.insertNodes([wrapper]);
    placeholder.select(0, 1);
    return;
  }
  for (const text of selected) {
    const parent = text.getParent();
    if (
      parent instanceof BbNode &&
      parent.tag === tag &&
      parent.value === (value ?? "") &&
      parent.getChildrenSize() === 1
    ) {
      parent.insertBefore(text);
      parent.remove();
      continue;
    }
    const wrapper = new BbNode(tag, value);
    text.replace(wrapper);
    wrapper.append(text);
  }
  const first = selected[0],
    last = selected.at(-1);
  const selection = first.select(0, 0);
  selection.focus.set(last.getKey(), last.getTextContentSize(), "text");
}

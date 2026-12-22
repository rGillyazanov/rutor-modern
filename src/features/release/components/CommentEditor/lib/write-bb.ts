import {
  $getRoot,
  $isElementNode,
  $isTextNode,
  type LexicalNode,
} from "lexical";
import { BbNode } from "@/features/release/components/CommentEditor/lib/bb-node";
function encode(node: LexicalNode): string {
  if (node instanceof BbNode) {
    const body = node.getChildren().map(encode).join("");
    if (!body) return "";
    return (
      "[" +
      node.tag +
      (node.value ? "=" + node.value : "") +
      "]" +
      (node.tag === "ul" ? "[*]" + body.replaceAll("• ", "[*]") : body) +
      "[/" +
      node.tag +
      "]"
    );
  }
  if ($isElementNode(node)) return node.getChildren().map(encode).join("");
  let text = node.getTextContent().replaceAll("\u200b", "");
  if ($isTextNode(node)) {
    for (const [format, tag] of [
      ["underline", "u"],
      ["italic", "i"],
      ["bold", "b"],
    ] as const) {
      if (node.hasFormat(format))
        text = "[" + tag + "]" + text + "[/" + tag + "]";
    }
  }
  return text;
}
export function writeBb() {
  return $getRoot().getChildren().map(encode).join("\n");
}

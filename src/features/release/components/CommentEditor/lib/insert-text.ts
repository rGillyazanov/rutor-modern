import { $getRoot, $getSelection, $isRangeSelection } from "lexical";

// Keep the selection inside the BBCode pair so typing replaces only its contents.
export function insertText(prefix: string, suffix = ""): void {
  const current = $getSelection();
  const range = $isRangeSelection(current) ? current : $getRoot().selectEnd();
  const selected = suffix ? range.getTextContent() : "";
  range.insertText(prefix + selected + suffix);
  if (suffix) {
    const end = range.anchor.offset - suffix.length;
    const key = range.anchor.key;
    range.anchor.set(key, end - selected.length, "text");
    range.focus.set(key, end, "text");
  }
}

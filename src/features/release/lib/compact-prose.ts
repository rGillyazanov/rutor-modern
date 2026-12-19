import { findRedundantSpacing } from "@/features/release/lib/find-redundant-spacing";

// Only normalize detached spoiler markup. Preserve spacing inside preformatted text.
export function compactProse(root: DocumentFragment | Element): void {
  const isBlank = (child: Node): boolean =>
    child.nodeType === 8 || (child.nodeType === 3 && !child.nodeValue.trim());

  for (const element of findRedundantSpacing(root)) {
    element.remove();
  }

  for (const element of [
    root,
    ...root.querySelectorAll("div,ul,ol,li,p,blockquote,section"),
  ]) {
    if (element instanceof Element && element.closest("pre,code")) {
      continue;
    }

    if (element instanceof Element && element.matches("ul,ol")) {
      continue;
    }

    let list = null;

    for (const node of Array.from(element.childNodes)) {
      if (isBlank(node)) {
        continue;
      }

      if (node.nodeName !== "LI") {
        list = null;
        continue;
      }

      if (!list) {
        list = document.createElement("ul");
        node.before(list);
      }

      list.append(node);
    }
  }
}

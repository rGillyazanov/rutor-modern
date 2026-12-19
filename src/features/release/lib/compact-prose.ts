// Only normalize detached spoiler markup. Preserve spacing inside preformatted text.
export function compactProse(root: DocumentFragment | Element): void {
  const isBlank = (child: Node): boolean =>
    child.nodeType === 8 || (child.nodeType === 3 && !child.nodeValue.trim());

  const isLineBreak = (child: Node): boolean => child?.nodeName === "BR";

  const isBlock = (child: Node) =>
    child instanceof Element &&
    child.matches("li,ul,ol,hr,table,div,p,blockquote");

  for (const element of [
    root,
    ...root.querySelectorAll("div,ul,ol,li,p,blockquote,section"),
  ]) {
    if (element instanceof Element && element.closest("pre,code")) {
      continue;
    }

    const parts = Array.from(element.childNodes).filter(
      (child) => !isBlank(child)
    );

    for (let index = 0; index < parts.length;) {
      if (!isLineBreak(parts[index])) {
        index++;
        continue;
      }

      const start = index;

      while (isLineBreak(parts[index])) {
        index++;
      }

      const keep =
        !start ||
        index === parts.length ||
        isBlock(parts[start - 1]) ||
        isBlock(parts[index])
          ? 0
          : 2;

      for (let cursor = start + keep; cursor < index; cursor++) {
        parts[cursor].remove();
      }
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

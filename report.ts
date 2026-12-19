export function parseBody(raw: string) {
  const template = document.createElement("template");
  template.innerHTML = raw;
  return template.content;
}
export function readReport(raw: string) {
  const frag = parseBody(
    raw
      .replace(/<br\s*\/?>[ \t]*\r?\n?/gi, "\n")
      .replace(/<\/(?:div|p|tr)>/gi, "\n"),
  );
  const plain = frag.textContent.replaceAll("\u00a0", " ").trim();
  const groups: { name: string; fields: [string, string][] }[] = [];
  let group: (typeof groups)[number];
  for (let line of plain.split(/\r?\n/)) {
    line = line.trim();
    if (!line) continue;
    const pair = line.match(/^(.{1,84}?)\s*:\s+(.+)$/);
    if (!pair && line.length < 78 && !line.includes("://")) {
      group = { name: line, fields: [] };
      groups.push(group);
    } else {
      if (!group) {
        group = { name: "", fields: [] };
        groups.push(group);
      }
      group.fields.push(pair ? [pair[1].trim(), pair[2]] : ["", line]);
    }
  }
  return { plain, groups };
}

// Only normalize detached spoiler markup. Preserve spacing inside preformatted text.
export function compactProse(root: DocumentFragment | Element) {
  const blank = (n: Node) =>
    n.nodeType === 8 || (n.nodeType === 3 && !n.nodeValue.trim());
  const line = (n: Node) => n?.nodeName === "BR";
  const block = (n: Node) =>
    n instanceof Element && n.matches("li,ul,ol,hr,table,div,p,blockquote");
  for (const el of [
    root,
    ...root.querySelectorAll("div,ul,ol,li,p,blockquote,section"),
  ]) {
    if (el instanceof Element && el.closest("pre,code")) continue;
    const parts = Array.from(el.childNodes).filter((n) => !blank(n));
    for (let i = 0; i < parts.length;) {
      if (!line(parts[i])) {
        i++;
        continue;
      }
      const start = i;
      while (line(parts[i])) i++;
      const keep =
        !start ||
        i === parts.length ||
        block(parts[start - 1]) ||
        block(parts[i])
          ? 0
          : 2;
      for (let j = start + keep; j < i; j++) parts[j].remove();
    }
    if (el instanceof Element && el.matches("ul,ol")) continue;
    let list = null;
    for (const node of Array.from(el.childNodes)) {
      if (blank(node)) continue;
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

export function parseBody(raw) {
  const template = document.createElement("template");
  template.innerHTML = raw;
  return template.content;
}
export function readReport(raw) {
  const frag = parseBody(
    raw
      .replace(/<br\s*\/?>[ \t]*\r?\n?/gi, "\n")
      .replace(/<\/(?:div|p|tr)>/gi, "\n"),
  );
  const plain = frag.textContent.replaceAll("\u00a0", " ").trim();
  const groups = [];
  let group;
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

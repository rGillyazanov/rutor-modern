export function insertCode(
  area: HTMLTextAreaElement,
  prefix: string,
  suffix = ""
) {
  const start = area.selectionStart;
  const selection = suffix ? area.value.slice(start, area.selectionEnd) : "";
  area.setRangeText(prefix + selection + suffix);
  area.focus();
  area.setSelectionRange(
    start + prefix.length,
    start + prefix.length + selection.length
  );
  return area.value;
}

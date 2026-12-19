export function parseSpoilerBody(raw: string): DocumentFragment {
  const template = document.createElement("template");

  template.innerHTML = raw;

  return template.content;
}

export function quoteComment(body: Element, author: string) {
  const copy = body.cloneNode(true) as Element;
  copy
    .querySelectorAll("script,style,textarea,fieldset,.hidewrap,blockquote")
    .forEach((node) => {
      node.remove();
    });
  copy.querySelectorAll("br").forEach((br) => {
    br.replaceWith("\n");
  });
  const safe = (text: string) =>
    text.replaceAll("[", "［").replaceAll("]", "］");
  const message = safe(copy.textContent.trim()).slice(0, 2000);
  return "[quote=" + safe(author) + "]" + message + "[/quote]\n";
}

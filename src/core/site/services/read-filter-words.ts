import { readText } from "@/core/site/services/read-text";

export function readFilterWords(content: Element): string[] {
  const heading = [...content.querySelectorAll("h2")].find((node) =>
    /запрещено использовать/i.test(readText(node))
  );
  const words = new Set<string>();
  for (let node = heading?.nextSibling; node; node = node.nextSibling) {
    if (node.nodeType === Node.ELEMENT_NODE && node.nodeName !== "BR") break;
    const word = readText(node);
    if (word) words.add(word);
  }
  return [...words];
}

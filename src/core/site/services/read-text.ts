export const readText = (node: Node): string =>
  node?.textContent?.trim().replace(/\s+/g, " ") || "";

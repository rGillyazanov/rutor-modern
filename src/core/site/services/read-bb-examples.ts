import type { BbExample } from "@/core/models/types/bb-example.types";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function readBbExamples(
  content: Element,
  bridge?: DomBridge
): BbExample[] {
  const table = content.querySelector<HTMLTableElement>(":scope > table");
  const items: BbExample[] = [];
  for (const row of Array.from(table?.rows ?? []).slice(1)) {
    const [input, output] = row.cells;
    const code = input?.textContent.trim();
    if (!code || !output) continue;

    if (code.includes("[")) {
      const preview = bridge?.move(
        output,
        "example-" + row.rowIndex,
        true,
        "rm-example"
      );
      items.push({ code, preview, smile: false });
    } else {
      const path = output.querySelector("img")?.getAttribute("src");
      const image =
        path &&
        /^(?:https?:)?\/\/cdnbunny\.org\/t\/smilies\/[\w.-]+\.gif$/i.test(path)
          ? path.replace(/^(?:https?:)?\/\//, "https://")
          : undefined;
      items.push({ code, image, smile: true });
    }
  }
  return items;
}

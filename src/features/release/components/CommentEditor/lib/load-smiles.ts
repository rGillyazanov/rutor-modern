import { readBbExamples } from "@/core/site/services/read-bb-examples";

export async function loadSmiles({ signal }: { signal: AbortSignal }) {
  const response = await fetch("/bb.php", { signal });
  if (!response.ok) throw new Error("smiles");
  const doc = new DOMParser().parseFromString(
    await response.text(),
    "text/html"
  );
  const items = readBbExamples(
    doc.querySelector("#content") ?? doc.body
  ).filter((item) => item.smile);
  if (!items.length) throw new Error("smiles");
  return items;
}

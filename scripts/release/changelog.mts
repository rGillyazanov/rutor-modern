import { strict as assert } from "node:assert";

import { versionPattern } from "./config.mts";

export function changelog(tag: string, text: string): string {
  assert(versionPattern.test(tag), "Ожидается тег vX.Y или vX.Y.Z");
  const entries = text
    .split(/^## +/m)
    .slice(1)
    .filter((entry) => entry.split(/\r?\n/, 1)[0].trim() === tag.slice(1));
  assert.equal(
    entries.length,
    1,
    `В CHANGELOG.md нужна одна запись ## ${tag.slice(1)}`
  );
  const changes = entries[0].split(/\r?\n/).slice(1).join("\n").trim();
  assert(changes, "Запись в CHANGELOG.md пуста");
  return changes;
}

import { strict as assert } from "node:assert";

import { changelog } from "./changelog.mts";
import { read } from "./read.mts";

export function releaseTag(): string {
  const pkg = JSON.parse(read("package.json"));
  const lock = JSON.parse(read("package-lock.json"));
  const tag = process.env.RELEASE_TAG || `v${pkg.version}`;
  for (const version of [
    pkg.version,
    lock.version,
    lock.packages[""].version,
    JSON.parse(read("src/static/manifest.json")).version,
  ]) {
    assert.equal(
      `v${version}`,
      tag,
      "Версии тега, npm и манифеста должны совпадать"
    );
  }
  changelog(tag, read("CHANGELOG.md"));
  return tag;
}

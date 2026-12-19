import { strict as assert } from "node:assert";

import { changelog } from "./changelog.mts";
import { read } from "./read.mts";

export function releaseTag(): string {
  const pkg = JSON.parse(read("package.json"));
  const lock = JSON.parse(read("package-lock.json"));
  const manifest = JSON.parse(read("src/static/manifest.json"));
  const tag = process.env.RELEASE_TAG || `v${manifest.version}`;
  assert.equal(
    tag,
    `v${manifest.version}`,
    "Тег должен совпадать с версией Chrome"
  );

  // npm requires a patch number even when the public release uses only major.minor.
  const version =
    manifest.version.split(".").length === 2
      ? `${manifest.version}.0`
      : manifest.version;
  for (const value of [pkg.version, lock.version, lock.packages[""].version]) {
    assert.equal(value, version, "Версии npm и манифеста должны совпадать");
  }
  changelog(tag, read("CHANGELOG.md"));
  return tag;
}

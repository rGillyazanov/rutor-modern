import { strict as assert } from "node:assert";
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  appendFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { zipSync, unzipSync } from "fflate";

import { archive, directory } from "./release/config.mts";
import { read } from "./release/read.mts";
import { releaseTag } from "./release/release-tag.mts";
import { sha256 } from "./release/sha256.mts";

const tag = releaseTag();
const lines = JSON.parse(read("coverage/lines.json"));
assert(
  lines.total > 0 && lines.covered === lines.total,
  "Требуется полное покрытие строк"
);

const names = readdirSync("dist", { withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => entry.name)
  .sort();
assert.deepEqual(names, [
  "128.png",
  "16.png",
  "32.png",
  "48.png",
  "LICENSES.txt",
  "manifest.json",
  "modern.js",
  "navigation.js",
  "player.html",
  "player.js",
  "popup.html",
  "rules.json",
  "site-modern.css",
  "start.js",
  "worker.js",
]);
const files = Object.fromEntries(
  names.map((name) => [name, readFileSync(`dist/${name}`)])
);
assert.equal(
  files["manifest.json"].toString(),
  read("src/static/manifest.json")
);
const zip = zipSync(files, { level: 9, mtime: new Date(2000, 0, 1) });
mkdirSync(directory, { recursive: true });
writeFileSync(`${directory}/${archive}`, zip);

// Run the browser suite against the actual ZIP without test instrumentation.
const unpacked = resolve("coverage", "packaged");
mkdirSync(unpacked, { recursive: true });
for (const [name, data] of Object.entries(unzipSync(zip))) {
  assert(files[name].equals(data));
  writeFileSync(resolve(unpacked, name), data);
}
execFileSync(
  process.execPath,
  [
    "node_modules/vitest/vitest.mjs",
    "run",
    "--reporter=default",
    "--reporter=json",
    "--outputFile.json=coverage/vitest.json",
  ],
  {
    stdio: "inherit",
    env: { ...process.env, RM_DIST: unpacked },
  }
);
const results = JSON.parse(read("coverage/vitest.json"));
assert(
  results.success &&
    results.numPassedTests > 0 &&
    results.numPassedTests === results.numTotalTests
);
const summary = `${tag} · ${results.numPassedTests} тестов · ${lines.covered}/${lines.total} строк · SHA-256 ${sha256(zip)}`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
if (process.env.GITHUB_OUTPUT)
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `tests=${results.numPassedTests}\nsha256=${sha256(zip)}\n`
  );

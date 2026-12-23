const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { createInstrumenter } = require("istanbul-lib-instrument");
const { createCoverageMap } = require("istanbul-lib-coverage");

const esbuild = require("esbuild");
const run = (...args) =>
  execFileSync(process.execPath, args, { stdio: "inherit" });
const dir = path.resolve("coverage");
const src = path.join(dir, "project");
const dist = path.join(dir, "extension");
const hits = path.join(dir, "events");
const map = createCoverageMap({});

// Reuse only an exact CI cache hit for the non-instrumented build.
// Test counters are still rebuilt below and must never ship in the ZIP.
if (
  process.env.RM_PREBUILT_DIST !== "1" ||
  !fs.existsSync("dist/manifest.json") ||
  !fs.existsSync("src/styles/tw-out.css")
) {
  run("scripts/build.mts");
}

for (const d of [src, dist, hits]) {
  fs.rmSync(d, { recursive: true, force: true });
  fs.mkdirSync(d, { recursive: true });
}
fs.cpSync("dist", dist, { recursive: true });

for (const folder of ["src", "tests"]) {
  fs.cpSync(folder, path.join(src, folder), { recursive: true });
}
fs.copyFileSync("tsconfig.json", path.join(src, "tsconfig.json"));

for (const file of fs.readdirSync("src", { recursive: true })) {
  if (
    !/\.tsx?$/.test(file) ||
    file.endsWith(".d.ts") ||
    file.startsWith(path.join("shared", "ui") + path.sep)
  ) {
    continue;
  }

  const key = path.join("src", file);
  const absolute = path.resolve(key);
  const instrument = createInstrumenter({
    esModules: true,
    coverageGlobalScope: "globalThis",
    coverageGlobalScopeFunc: false,
    parserPlugins: ["typescript", ...(file.endsWith("x") ? ["jsx"] : [])],
  });
  const code = instrument.instrumentSync(
    fs.readFileSync(key, "utf8"),
    absolute
  );
  fs.writeFileSync(path.join(src, key), code);
  map.addFileCoverage(instrument.lastFileCoverage());
}

// Stream just the statement counts from the main and isolated worlds.
function sendCoverage() {
  const flush = () => {
    const hits = Object.entries(globalThis.__coverage__ || {}).map(
      ([file, coverage]) => [file, coverage.s]
    );

    console.debug("rm:coverage:" + JSON.stringify(hits));
  };

  window.navigation?.addEventListener("navigate", flush);
  addEventListener("beforeunload", flush);
  addEventListener("pagehide", flush);
  addEventListener("rm:collect", flush);
}

const send = "(" + sendCoverage.toString() + ")();";

const options = {
  absWorkingDir: src,
  bundle: true,
  jsx: "automatic",
  minify: true,
  target: "chrome116",
  footer: { js: send },
  loader: { ".css": "text", ".png": "dataurl" },
};
esbuild.buildSync({
  ...options,
  entryPoints: ["src/entries/main.ts"],
  outfile: path.join(dist, "modern.js"),
});
esbuild.buildSync({
  ...options,
  entryPoints: ["src/entries/navigation.ts", "src/entries/start.ts"],
  outdir: dist,
});
fs.writeFileSync(
  path.join(src, "setup.ts"),
  `
import { writeFileSync } from "node:fs";
import { afterAll } from "vitest";

afterAll(() => {
  const hits = Object.entries(globalThis.__coverage__ || {}).map(
    ([file, coverage]) => [file, coverage.s]
  );
  const path = process.env.RM_HITS + "/" + crypto.randomUUID() + ".json";

  writeFileSync(path, JSON.stringify(hits));
});
`
);
fs.copyFileSync("vitest.config.mts", path.join(src, "vitest.config.mts"));
process.env.RM_DIST = dist;
process.env.RM_HITS = hits;
try {
  run("node_modules/vitest/vitest.mjs", "run", "--root", src);
} catch {
  process.exitCode = 1;
}

for (const name of fs.readdirSync(hits)) {
  for (const [key, counts] of JSON.parse(
    fs.readFileSync(path.join(hits, name), "utf8")
  )) {
    const file = map.fileCoverageFor(key);
    for (const [index, count] of Object.entries(counts)) {
      file.s[index] += count;
    }
  }
}
const missing = {};

for (const key of map.files()) {
  const file = map.fileCoverageFor(key);
  const lines = file.getUncoveredLines();

  if (lines.length) {
    missing[path.relative(".", key)] = lines;
  }
}
fs.writeFileSync(
  path.join(dir, "missing.json"),
  JSON.stringify(missing, null, 2)
);
const lines = map.getCoverageSummary().lines;
console.log("Line coverage", lines);

for (const [file, nums] of Object.entries(missing))
  console.log(file, nums.join(","));
fs.writeFileSync(path.join(dir, "lines.json"), JSON.stringify(lines));
if (lines.covered !== lines.total) process.exitCode = 1;

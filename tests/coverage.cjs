const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { createInstrumenter } = require("istanbul-lib-instrument");
const { createCoverageMap } = require("istanbul-lib-coverage");

const esbuild = require("esbuild");
const run = (...args) =>
  execFileSync(process.execPath, args, { stdio: "inherit" });
const dir = path.resolve("coverage");
const src = path.join(dir, "src");
const dist = path.join(dir, "extension");
const hits = path.join(dir, "events");
const map = createCoverageMap({});
// Build a separate extension. Test counters must never ship in the ZIP.
run("build.cjs");
for (const d of [src, dist, hits]) {
  fs.rmSync(d, { recursive: true, force: true });
  fs.mkdirSync(d, { recursive: true });
}
fs.cpSync("dist", dist, { recursive: true });
for (const folder of ["components", "hooks", "tests", "lib"])
  fs.cpSync(folder, path.join(src, folder), { recursive: true });
for (const name of ["logo.png", "tw-out.css", "tsconfig.json"])
  fs.copyFileSync(name, path.join(src, name));
for (const folder of [".", "components", "hooks", "lib"]) {
  for (const file of fs.readdirSync(folder)) {
    if (!/\.tsx?$/.test(file) || file.endsWith(".d.ts")) continue;
    const key = path.join(folder, file);
    const absolute = path.resolve(key);
    const instrument = createInstrumenter({
      esModules: true,
      coverageGlobalScope: "globalThis",
      coverageGlobalScopeFunc: false,
      parserPlugins: ["typescript", ...(file.endsWith("x") ? ["jsx"] : [])],
    });
    const code = instrument.instrumentSync(
      fs.readFileSync(key, "utf8"),
      absolute,
    );
    fs.writeFileSync(path.join(src, key), code);
    map.addFileCoverage(instrument.lastFileCoverage());
  }
}
// Stream just the statement counts from the main and isolated worlds.
const send =
  '(()=>{const flush=()=>{const hits=Object.entries(globalThis.__coverage__||{}).map(([file,c])=>[file,c.s]);console.debug("rm:coverage:"+JSON.stringify(hits))};window.navigation?.addEventListener("navigate",flush);addEventListener("beforeunload",flush);addEventListener("pagehide",flush);addEventListener("rm:collect",flush)})();';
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
  entryPoints: ["app.tsx"],
  outfile: path.join(dist, "modern.js"),
});
esbuild.buildSync({
  ...options,
  entryPoints: ["navigation.ts", "start.ts"],
  outdir: dist,
});
fs.writeFileSync(
  path.join(src, "setup.ts"),
  `
import {afterAll} from "vitest"
import fs from 'node:fs'
afterAll(()=>{fs.writeFileSync(process.env.RM_HITS+'/'+crypto.randomUUID()+'.json',JSON.stringify(Object.entries(globalThis.__coverage__||{}).map(([file,c])=>[file,c.s])))})
`,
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
    fs.readFileSync(path.join(hits, name), "utf8"),
  )) {
    const file = map.fileCoverageFor(key);
    for (const [index, count] of Object.entries(counts)) file.s[index] += count;
  }
}
const missing = {};
for (const key of map.files()) {
  const file = map.fileCoverageFor(key);
  const lines = file.getUncoveredLines();
  if (lines.length) missing[path.relative(".", key)] = lines;
}
fs.writeFileSync(
  path.join(dir, "missing.json"),
  JSON.stringify(missing, null, 2),
);
const lines = map.getCoverageSummary().lines;
console.log("Line coverage", lines);
for (const [file, nums] of Object.entries(missing))
  console.log(file, nums.join(","));
fs.writeFileSync(path.join(dir, "lines.json"), JSON.stringify(lines));
if (lines.covered !== lines.total) process.exitCode = 1;

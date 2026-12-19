import { copyFileSync, mkdirSync, rmSync } from "node:fs";

import { build } from "esbuild";
import sharp from "sharp";

import { buildStyles } from "./build/build-styles.mts";
import { writeLicenses } from "./build/write-licenses.mts";

mkdirSync("dist", { recursive: true });

// Older versions shipped a separate parser. It is now bundled into the worker.
rmSync("dist/metadata.js", { force: true });

for (const file of [
  "manifest.json",
  "rules.json",
  "popup.html",
  "player.html",
]) {
  copyFileSync("src/static/" + file, "dist/" + file);
}

buildStyles();
writeLicenses();

await build({
  entryPoints: [
    "src/entries/start.ts",
    "src/entries/navigation.ts",
    "src/entries/worker.ts",
  ],
  target: "chrome116",
  bundle: true,
  outdir: "dist",
});

await build({
  entryPoints: ["src/entries/player.ts"],
  target: "chrome116",
  bundle: true,
  minify: true,
  outfile: "dist/player.js",
  legalComments: "inline",
});

await build({
  entryPoints: ["src/entries/main.ts"],
  bundle: true,
  jsx: "automatic",
  outfile: "dist/modern.js",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  loader: {
    ".css": "text",
    ".png": "dataurl",
  },
  legalComments: "inline",
  target: "chrome116",
});

for (const size of [16, 32, 48, 128]) {
  await sharp("src/assets/logo.png")
    .resize(size, size)
    .png()
    .toFile("dist/" + size + ".png");
}

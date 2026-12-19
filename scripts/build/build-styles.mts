import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

import { embedFont } from "./embed-font.mts";

export function buildStyles(): void {
  const output = "src/styles/tw-out.css";

  execFileSync(process.execPath, [
    "node_modules/@tailwindcss/cli/dist/index.mjs",
    "-i",
    "src/styles/theme.css",
    "-o",
    output,
    "--minify",
  ]);

  // Shadow roots cannot register @property. Use Tailwind's scoped fallback values.
  const shadowStyles = readFileSync(output, "utf8").replace(
    /@layer properties\{@supports [^{]+\{/,
    "@layer properties{@media all{"
  );

  writeFileSync(output, shadowStyles);

  const typography = readFileSync("src/styles/typeset.css", "utf8").replace(
    /\.typeset\b/g,
    "#rm-root .typeset"
  );
  const legacy = readFileSync("src/styles/legacy.css", "utf8");

  writeFileSync(
    "dist/site-modern.css",
    [embedFont(), typography, legacy].join("\n")
  );
}

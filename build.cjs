const fs = require("node:fs"),

  sharp = require("sharp"),
  esbuild = require("esbuild");
const dir = "./dist/";
fs.mkdirSync(dir, { recursive: true });
for (let name of ["button", "input", "badge", "table"]) {
  const source = require("./" + name + ".json").files[0].content;
  fs.writeFileSync(
    name + ".tsx",
    source
      .replace('"cn"', '"./cn"')
      .replace(
        'import { Slot } from "radix-ui"',
        'import * as Slot from "@radix-ui/react-slot"',
      )
      .replaceAll("transition-all", "transition-colors")
      .replaceAll("outline-none", ""),
  );
}
fs.writeFileSync(
  "cn.ts",
  'import {clsx} from "clsx";import {twMerge} from "tailwind-merge";export const cn=(...args)=>twMerge(clsx(args))',
);
fs.writeFileSync(
  "tw.css",
  '@import "tailwindcss" source(none);\n@source "./{input,button,badge,table}.tsx";\n@custom-variant dark (&:where(.night,.night *));',
);
require("child_process").execFileSync(process.execPath, [
  "node_modules/@tailwindcss/cli/dist/index.mjs",
  "-i",
  "tw.css",
  "-o",
  "tw-out.css",
  "--minify",
]);
for (const file of ["manifest.json", "popup.html", "start.js"])
  fs.copyFileSync(file, dir + file);
for (const n of [16, 32, 48, 128])
  sharp("logo.svg", { density: 384 })
    .resize(n, n)
    .png()
    .toFile(dir + n + ".png");
const fontdir = "node_modules/@fontsource-variable/inter/";
const font = fs
  .readFileSync(fontdir + "index.css", "utf8")
  .match(/@font-face\s*{[^}]+}/g)
  .filter((t) => /inter-(latin|cyrillic)-wght/.test(t))
  .join("\n")
  .replace(
    /url\(\.\/files\/(.*?)\)/g,
    (_, name) =>
      "url(data:font/woff2;base64," +
      fs.readFileSync(fontdir + "files/" + name).toString("base64") +
      ")",
  )
  .replaceAll("Inter Variable", "Rutor Inter");
fs.writeFileSync(
  dir + "site-modern.css",
  font + "\n" + fs.readFileSync("legacy.css", "utf8"),
);
esbuild.buildSync({
  entryPoints: ["app.jsx"],
  bundle: true,
  jsx: "automatic",
  outfile: dir + "modern.js",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".css": "text", ".svg": "text" },
  legalComments: "inline",
  target: "chrome116",
});
const licenses = [
  "shadcn.txt",
  ...[
    "@fontsource-variable/inter",
    "react",
    "react-dom",
    "scheduler",
    "class-variance-authority",
    "lucide-react",
    "tailwind-merge",
    "clsx",
    "tailwindcss",
    "@radix-ui/react-slot",
    "@radix-ui/react-compose-refs",
  ].map((p) => {
    const root = "node_modules/" + p + "/";
    return root + fs.readdirSync(root).find((f) => /^licen[sc]e/i.test(f));
  }),
];
fs.writeFileSync(
  dir + "LICENSES.txt",
  licenses
    .map(
      (f) => f + "\n" + (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "MIT"),
    )
    .join("\n\n"),
);

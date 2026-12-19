const fs = require("node:fs"),
  sharp = require("sharp"),
  esbuild = require("esbuild");
const dir = "./dist/";
fs.mkdirSync(dir, { recursive: true });
// Since 1.1.3 the worker includes its parser. Drop older standalone builds.
fs.rmSync(dir + "metadata.js", { force: true });
require("child_process").execFileSync(process.execPath, [
  "node_modules/@tailwindcss/cli/dist/index.mjs",
  "-i",
  "theme.css",
  "-o",
  "tw-out.css",
  "--minify",
]);
// Shadow roots cannot register @property. Use Tailwind's scoped fallback values.
const tw = fs
  .readFileSync("tw-out.css", "utf8")
  .replace(
    /@layer properties\{@supports [^{]+\{/,
    "@layer properties{@media all{",
  );
fs.writeFileSync("tw-out.css", tw);
for (const file of ["manifest.json", "rules.json", "popup.html"])
  fs.copyFileSync(file, dir + file);
esbuild.buildSync({
  entryPoints: ["start.ts", "navigation.ts", "worker.ts"],
  target: "chrome116",
  bundle: true,
  outdir: dir,
});
for (const n of [16, 32, 48, 128])
  sharp("logo.png")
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
  font +
    "\n" +
    fs
      .readFileSync("typeset.css", "utf8")
      .replace(/\.typeset\b/g, "#rm-root .typeset") +
    "\n" +
    fs.readFileSync("legacy.css", "utf8"),
);
esbuild.buildSync({
  entryPoints: ["app.tsx"],
  bundle: true,
  jsx: "automatic",
  outfile: dir + "modern.js",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".css": "text", ".png": "dataurl" },
  legalComments: "inline",
  target: "chrome116",
});
const licenses = [
  "shadcn.txt",
  "embla.txt",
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
    "@base-ui/react",
    "@base-ui/utils",
    "@tanstack/react-query",
    "@tanstack/query-core",
    "@tanstack/react-virtual",
    "@tanstack/virtual-core",
    "react-day-picker",
    "date-fns",
    "motion",
    "motion-dom",
    "motion-utils",
    "framer-motion",
    "@floating-ui/react-dom",
    "@floating-ui/dom",
    "@floating-ui/core",
    "@floating-ui/utils",
    "tw-animate-css",
    "shadcn",
  ].map((p) => {
    const root = "node_modules/" + p + "/";
    if (!fs.existsSync(root)) return null;
    return root + fs.readdirSync(root).find((f) => /^licen[sc]e/i.test(f));
  }),
];
fs.writeFileSync(
  dir + "LICENSES.txt",
  licenses
    .filter(Boolean)
    .map(
      (f) => f + "\n" + (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "MIT"),
    )
    .join("\n\n"),
);

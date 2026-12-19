import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const dependencies = [
  "@fontsource-variable/inter",
  "react",
  "hls.js",
  "lexical",
  ...readdirSync("node_modules/@lexical")
    .sort()
    .map((name) => "@lexical/" + name),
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
];

export function writeLicenses(): void {
  const files = ["licenses/shadcn.txt", "licenses/embla.txt"];

  for (const dependency of dependencies) {
    const root = "node_modules/" + dependency + "/";

    if (!existsSync(root)) {
      continue;
    }

    const license = readdirSync(root).find((file) => /^licen[sc]e/i.test(file));

    if (license) {
      files.push(root + license);
    }
  }

  const notices = files.map((file) => file + "\n" + readFileSync(file, "utf8"));

  writeFileSync("dist/LICENSES.txt", notices.join("\n\n"));
}

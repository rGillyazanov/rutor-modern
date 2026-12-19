import { readFileSync } from "node:fs";

export function embedFont(): string {
  const fontDirectory = "node_modules/@fontsource-variable/inter/";

  return readFileSync(fontDirectory + "index.css", "utf8")
    .match(/@font-face\s*{[^}]+}/g)
    .filter((face) => /inter-(latin|cyrillic)-wght/.test(face))
    .join("\n")
    .replace(
      /url\(\.\/files\/(.*?)\)/g,
      (_, name) =>
        "url(data:font/woff2;base64," +
        readFileSync(fontDirectory + "files/" + name).toString("base64") +
        ")"
    )
    .replaceAll("Inter Variable", "Rutor Inter");
}

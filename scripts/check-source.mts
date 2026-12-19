import { readdirSync, readFileSync } from "node:fs";
import { basename, dirname, sep } from "node:path";

import { ts } from "ts-morph";

const files = readdirSync("src", { recursive: true, encoding: "utf8" })
  .map((file) => file.split(sep).join("/"))
  .filter(
    (file) =>
      /\.tsx?$/.test(file) &&
      !file.endsWith(".d.ts") &&
      !file.startsWith("shared/ui/")
  );
const modules = new Map(
  files.map((file) => [file.replace(/\.tsx?$/, ""), file])
);
const imports = new Map<string, string[]>();
const issues: string[] = [];

function checkImport(file: string, path: string): void {
  if (path.startsWith(".")) {
    issues.push(`${file} — используйте @/ для ${path}`);
  }

  if (!path.startsWith("@/")) {
    return;
  }

  const module = path.slice(2);
  const target = modules.get(module) ?? modules.get(module + "/index");

  if (!target) {
    return; // Assets and library components are checked by TypeScript.
  }

  imports.get(file).push(target);

  const [layer, feature] = file.split("/");
  const [targetLayer, targetFeature] = target.split("/");

  if (
    (layer === "shared" && targetLayer !== "shared") ||
    (layer === "core" && !["core", "shared"].includes(targetLayer)) ||
    (layer === "features" &&
      (targetLayer === "app" ||
        (targetLayer === "features" && feature !== targetFeature)))
  ) {
    issues.push(`${file} — недопустимая зависимость ${path}`);
  }

  if (
    targetLayer === "features" &&
    layer !== "features" &&
    module !== "features/" + targetFeature
  ) {
    issues.push(`${file} — используйте публичный вход фичи ${targetFeature}`);
  }
}

function checkSource(file: string): void {
  const source = ts.createSourceFile(
    file,
    readFileSync("src/" + file, "utf8"),
    ts.ScriptTarget.Latest,
    true
  );
  const isIndex = basename(file) === "index.ts";
  const isType = file.endsWith(".types.ts");
  let exported = 0;

  imports.set(file, []);

  for (const node of source.statements) {
    if (ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
        checkImport(file, node.moduleSpecifier.text);
      }

      if (
        !node.exportClause ||
        !ts.isNamedExports(node.exportClause) ||
        (!isIndex && node.exportClause.elements.length)
      ) {
        issues.push(`${file} — именованные реэкспорты размещаются в index.ts`);
      }

      continue;
    }

    if (isIndex) {
      issues.push(`${file} — оставьте только именованные реэкспорты`);
    }

    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      checkImport(file, node.moduleSpecifier.text);
      continue;
    }

    if (
      !ts.canHaveModifiers(node) ||
      !ts
        .getModifiers(node)
        ?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      continue;
    }

    exported += ts.isVariableStatement(node)
      ? node.declarationList.declarations.length
      : 1;
    const isContract =
      ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node);

    if (
      isContract !== isType ||
      (isContract && basename(dirname(file)) !== "types")
    ) {
      issues.push(`${file} — типы размещаются в types/*.types.ts`);
    }
  }

  if (exported > 1 || (isType && exported !== 1)) {
    issues.push(`${file} — ожидается один именованный экспорт`);
  }
}

const visited = new Set<string>();
const active = new Set<string>();

function checkCycles(file: string): void {
  if (active.has(file)) {
    issues.push(`Цикл в импортах ${[...active, file].join(" → ")}`);
    return;
  }

  if (visited.has(file)) {
    return;
  }

  active.add(file);

  for (const dependency of imports.get(file)) {
    checkCycles(dependency);
  }

  active.delete(file);
  visited.add(file);
}

files.forEach(checkSource);
files.forEach(checkCycles);

if (issues.length) {
  console.error(issues.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Проверено модулей — ${files.length}`);
}

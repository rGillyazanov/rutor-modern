import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

import { changelog } from "./release/changelog.mts";
import { archive, directory, versionPattern } from "./release/config.mts";
import { read } from "./release/read.mts";
import { releaseTag } from "./release/release-tag.mts";
import { report } from "./release/report.mts";
import { sha256 } from "./release/sha256.mts";

const gh = (...args: string[]) =>
  execFileSync("gh", args, { encoding: "utf8" });
const endpoint = "repos/{owner}/{repo}/contents/README.md";
const getReadme = () => JSON.parse(gh("api", endpoint + "?ref=main"));
const decode = (file: { content: string }) =>
  Buffer.from(file.content, "base64").toString("utf8");

export function newer(tag: string, current: string) {
  assert(versionPattern.test(tag) && versionPattern.test(current));
  const normalize = (value: string) =>
    value.split(".").length === 2 ? `${value}.0` : value;
  return (
    normalize(tag).localeCompare(normalize(current), "en", { numeric: true }) >
    0
  );
}

if (import.meta.main) {
  const tag = releaseTag();
  assert.equal(tag, process.env.GITHUB_REF_NAME);
  const path = `${directory}/${archive}`;
  const hash = sha256(readFileSync(path));
  assert.equal(hash, process.env.ARCHIVE_SHA256);
  const { notes, update } = report(
    tag,
    hash,
    Number(process.env.TESTS),
    Number(process.env.ENGINES)
  );
  const releases: { tagName: string; isLatest: boolean; isDraft: boolean }[] =
    JSON.parse(
      gh(
        "release",
        "list",
        "--limit",
        "1000",
        "--json",
        "tagName,isLatest,isDraft"
      )
    );
  const latest = releases.find((item) => item.isLatest);
  const existing = releases.find((item) => item.tagName === tag);
  const makeLatest = !latest || newer(tag, latest.tagName);
  if (makeLatest || existing?.isLatest) update(decode(getReadme()));
  if (existing) {
    assert(
      !existing.isDraft,
      "Для этого тега уже есть черновик. Проверьте вложения в GitHub Releases."
    );
  } else {
    const file = `${directory}/notes.md`;
    writeFileSync(file, notes(changelog(tag, read("CHANGELOG.md"))));
    console.log(
      gh(
        "release",
        "create",
        tag,
        path,
        "--verify-tag",
        `--latest=${makeLatest}`,
        "--title",
        `Rutor Modern ${tag.slice(1)}`,
        "--notes-file",
        file
      )
    );
  }
  // Never replace a published ZIP, including when a failed README update is retried.
  const assets: { name: string; digest: string }[] = JSON.parse(
    gh("api", "repos/{owner}/{repo}/releases/tags/" + tag)
  ).assets;
  assert.equal(
    assets.find((asset) => asset.name === archive)?.digest,
    `sha256:${hash}`,
    "В релизе другой архив"
  );
  if (
    gh(
      "api",
      "repos/{owner}/{repo}/releases/latest",
      "--jq",
      ".tag_name"
    ).trim() === tag
  ) {
    const file = getReadme();
    const text = decode(file);
    const next = update(text);
    if (text !== next) {
      // GitHub checks the original blob SHA, so parallel README edits cannot be overwritten.
      execFileSync(
        "gh",
        ["api", "--method", "PUT", endpoint, "--input", "-", "--silent"],
        {
          input: JSON.stringify({
            branch: "main",
            sha: file.sha,
            message: `Обновлены бейджи релиза ${tag}`,
            content: Buffer.from(next).toString("base64"),
          }),
        }
      );
    }
  }
}

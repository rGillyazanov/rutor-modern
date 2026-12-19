import { strict as assert } from "node:assert";
import { test } from "node:test";

import { changelog } from "./release/changelog.mts";
import { read } from "./release/read.mts";
import { releaseTag } from "./release/release-tag.mts";
import { report } from "./release/report.mts";
import { sha256 } from "./release/sha256.mts";
import { newer } from "./publish.mts";
import { checkVerdicts } from "./release/check-verdicts.mts";
import { scan } from "./virustotal.mts";

const zip = Buffer.from("test zip");
const hash = sha256(zip);
const stats = {
  malicious: 0,
  suspicious: 0,
  harmless: 1,
  undetected: 63,
  timeout: 2,
  "type-unsupported": 10,
};
const upload = { data: { type: "analysis", id: "id" } };
const done = {
  data: { id: "id", attributes: { status: "completed", stats } },
  meta: { file_info: { sha256: hash } },
};
const wait = async () => {};

test("тег совпадает с версией проекта и разделом CHANGELOG", () => {
  assert(releaseTag());
  assert.equal(changelog("v1.0", "## 1.0\n- Релиз"), "- Релиз");
  assert(!newer("v1.0.0", "v1.0"));
  assert(newer("v1.0.1", "v1.0"));
  assert(newer("v1.1", "v1.0.9"));
  const log = "## 1.10.2\r\n\r\n- Новое\r\n## 1.1.0\r\n- Старое";
  assert.equal(changelog("v1.10.2", log), "- Новое");
  for (const tag of ["v1.10", "v1.10.3", "v1.10.2-rc"])
    assert.throws(() => changelog(tag, log));
  assert.throws(() => changelog("v1.10.2", log + "\n" + log));
  assert(newer("v1.10.0", "v1.9.9"));
  assert(!newer("v1.2.0", "v1.10.0"));
  assert(!newer("v1.2.0", "v1.2.0"));
});

test("README и релиз содержат один и тот же отчёт, повторное обновление ничего не меняет", () => {
  const { update, notes } = report("v2.3.4", hash, 110, 65);
  const old = read("README.md");
  const short = report("v1.0", hash, 110, 65).update;
  assert(short(old).includes("/download/v1.0/Rutor-Modern.zip"));
  assert.equal(short(short(old)), short(old));
  const next = update(short(old));
  assert(next.includes("VirusTotal-0%2F65"));
  assert(next.includes("Vitest-110_тестов"));
  assert(next.includes("/download/v2.3.4/Rutor-Modern.zip"));
  assert.equal(next.split(hash).length, 3);
  assert.equal(update(next), next);
  assert.equal(
    old.slice(old.indexOf("## Установка")),
    next.slice(next.indexOf("## Установка"))
  );
  assert.throws(() => update("нет разметки"));
  assert.throws(() => report("v2.3.4", hash, 0, 65));
  assert(notes("- Правка").includes(`${hash}/detection`));
});

test("VirusTotal проверяет сам ZIP, учитывает лимит запросов и дожидается результата", async () => {
  const responses = [
    Response.json(upload),
    new Response(null, { status: 429 }),
    Response.json({ data: { id: "id", attributes: { status: "queued" } } }),
    Response.json(done),
  ];
  const pauses: number[] = [];
  const total = await scan(
    zip,
    "test",
    async (url, options) => {
      if (responses.length === 4) {
        assert.equal(url, "https://www.virustotal.com/api/v3/files");
        assert(options.body instanceof FormData);
        const file = options.body.get("file");
        assert(file instanceof File);
        assert.equal(sha256(new Uint8Array(await file.arrayBuffer())), hash);
      } else assert.equal(url, "https://www.virustotal.com/api/v3/analyses/id");
      return responses.shift();
    },
    async (ms) => {
      pauses.push(ms);
    }
  );
  assert.equal(total, 64);
  assert.deepEqual(pauses, [16000, 60000, 16000]);
});

test("при срабатываниях и неполной статистике публикация запрещена", () => {
  for (const item of [
    { ...stats, suspicious: 1 },
    { ...stats, malicious: 1 },
    { ...stats, undetected: 0, harmless: 0 },
    { undetected: 32 },
  ])
    assert.throws(() => checkVerdicts(item));
});

test("нет ключа, ошибка доступа, тайм-аут и подмена архива останавливают релиз", async () => {
  await assert.rejects(scan(zip, ""), /VT_API_KEY/);
  await assert.rejects(
    scan(zip, "test", async () => new Response(null, { status: 403 }), wait),
    /403/
  );
  await assert.rejects(
    scan(
      zip,
      "test",
      async (_, options) =>
        Response.json(
          options.body
            ? upload
            : { data: { id: "id", attributes: { status: "in-progress" } } }
        ),
      wait
    ),
    /не завершил/
  );
  await assert.rejects(
    scan(
      Buffer.from("other"),
      "test",
      async (_, options) => Response.json(options.body ? upload : done),
      wait
    ),
    /SHA-256/
  );
});

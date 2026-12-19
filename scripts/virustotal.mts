import { strict as assert } from "node:assert";
import { readFileSync, appendFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { archive, directory, sha256 } from "./release.mts";

export function checkVerdicts(stats: Record<string, number>) {
  const { malicious, suspicious, harmless, undetected } = stats;
  for (const count of [malicious, suspicious, harmless, undetected]) {
    assert(
      Number.isSafeInteger(count) && count >= 0,
      "Неполная статистика VirusTotal",
    );
  }
  const total = malicious + suspicious + harmless + undetected;
  assert(total > 0, "Нет результатов проверки");
  assert(
    malicious + suspicious === 0,
    `VirusTotal обнаружил угрозы или подозрительные файлы (${malicious + suspicious} из ${total})`,
  );
  return total;
}

export async function scan(
  zip: Buffer<ArrayBuffer>,
  key: string,
  request = fetch,
  wait: (ms: number) => Promise<void> = sleep,
) {
  if (!key?.trim())
    throw new Error(
      "Добавьте VT_API_KEY в Settings → Secrets and variables → Actions",
    );
  assert(
    zip.length > 0 && zip.length < 32_000_000,
    "Неверный размер ZIP для VirusTotal",
  );
  const hash = sha256(zip);
  const api = async (path: string, body?: FormData) => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const response = await request(
        `https://www.virustotal.com/api/v3/${path}`,
        {
          method: body ? "POST" : "GET",
          body,
          headers: { "x-apikey": key },
          signal: AbortSignal.timeout(60000),
          redirect: "error",
        },
      );
      if (response.ok) return response.json();
      if (response.status !== 429 && response.status < 500)
        throw new Error(`VirusTotal HTTP ${response.status}`);
      if (attempt < 3)
        await wait(
          Math.max(60, Number(response.headers.get("retry-after")) || 0) * 1000,
        );
    }
    throw new Error("VirusTotal недоступен или исчерпана квота");
  };
  const form = new FormData();
  form.set("file", new Blob([zip], { type: "application/zip" }), archive);
  const upload = await api("files", form);
  assert(
    upload.data.type === "analysis" &&
      typeof upload.data.id === "string" &&
      upload.data.id.length > 0,
  );
  for (let poll = 0; poll < 40; poll++) {
    await wait(16000);
    const result = await api(`analyses/${encodeURIComponent(upload.data.id)}`);
    assert.equal(result.data.id, upload.data.id);
    const { status, stats } = result.data.attributes;
    if (status === "completed") {
      const digest =
        result.meta?.file_info?.sha256 ?? (await api(`files/${hash}`)).data.id;
      assert.equal(digest, hash, "SHA-256 в отчёте не совпал с ZIP");
      return checkVerdicts(stats);
    }
    assert(
      ["queued", "in-progress"].includes(status),
      "Неизвестный статус VirusTotal",
    );
  }
  throw new Error("VirusTotal не завершил проверку за отведённое время");
}

if (import.meta.main) {
  const zip = readFileSync(`${directory}/${archive}`);
  assert.equal(sha256(zip), process.env.ARCHIVE_SHA256);
  console.log(`https://www.virustotal.com/gui/file/${sha256(zip)}/detection`);
  const engines = await scan(zip, process.env.VT_API_KEY);
  console.log(`VirusTotal — 0 из ${engines}`);
  appendFileSync(process.env.GITHUB_OUTPUT, `engines=${engines}\n`);
}

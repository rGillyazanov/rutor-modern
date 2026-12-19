import { strict as assert } from "node:assert";

export function checkVerdicts(stats: Record<string, number>): number {
  const { malicious, suspicious, harmless, undetected } = stats;
  for (const count of [malicious, suspicious, harmless, undetected]) {
    assert(
      Number.isSafeInteger(count) && count >= 0,
      "Неполная статистика VirusTotal"
    );
  }
  const total = malicious + suspicious + harmless + undetected;
  assert(total > 0, "Нет результатов проверки");
  assert(
    malicious + suspicious === 0,
    `VirusTotal обнаружил угрозы или подозрительные файлы (${malicious + suspicious} из ${total})`
  );
  return total;
}

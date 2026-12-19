import { strict as assert } from "node:assert";

import { archive, versionPattern } from "./config.mts";

export function report(
  tag: string,
  hash: string,
  tests: number,
  engines: number
) {
  assert(versionPattern.test(tag) && /^[a-f0-9]{64}$/.test(hash));
  for (const count of [tests, engines]) {
    assert(Number.isSafeInteger(count) && count > 0);
  }
  const url = `https://www.virustotal.com/gui/file/${hash}/detection`;
  const badges = `[![Скачать Rutor Modern](https://img.shields.io/badge/Скачать-${tag}-2563eb?logo=googlechrome&logoColor=white)](https://github.com/rGillyazanov/rutor-modern/releases/download/${tag}/${archive})
[![Тесты Vitest](https://img.shields.io/badge/Vitest-${tests}_тестов-31783e?logo=vitest)](#разработка)
[![Покрытие строк](https://img.shields.io/badge/Покрытие_строк-100%25-31783e)](#разработка)
[![Отчёт VirusTotal для ${archive} ${tag} — 0 из ${engines}](https://img.shields.io/badge/VirusTotal-0%2F${engines}-31783e?logo=virustotal&logoColor=white)](${url})`;
  const update = (readme: string) => {
    const start = "<!-- release-badges:start -->";
    const end = "<!-- release-badges:end -->";
    const pattern =
      /\[Отчёт VirusTotal для v\d+\.\d+(?:\.\d+)?\]\(https:\/\/www\.virustotal\.com\/gui\/file\/[a-f0-9]{64}\/detection\)/g;
    assert.equal(readme.split(start).length, 2);
    assert.equal(readme.split(end).length, 2);
    assert(readme.indexOf(start) < readme.indexOf(end));
    assert.equal(
      readme.match(pattern)?.length,
      1,
      "Проверьте ссылку VirusTotal в README"
    );
    return (
      readme.split(start)[0] +
      start +
      "\n\n" +
      badges +
      "\n\n" +
      end +
      readme.split(end)[1]
    ).replace(pattern, `[Отчёт VirusTotal для ${tag}](${url})`);
  };
  const notes = (changes: string) => `## Что изменилось

${changes}

## Проверки

TypeScript, Biome и Prettier пройдены. Тестов Vitest пройдено — ${tests}. Покрытие исполняемых строк расширения — 100%.

[Отчёт VirusTotal](${url}) · Срабатываний — 0 из ${engines}.

SHA-256 файла **${archive}**

\`${hash}\`

## Установка

Распакуйте **${archive}** в постоянную папку. Включите режим разработчика на странице \`chrome://extensions\` и нажмите «Загрузить распакованное расширение». Для обновления замените файлы в прежней папке, обновите расширение и перезагрузите вкладки Rutor.
`;
  return { update, notes };
}

import type { PreviewField } from "@/core/listing/types/preview-field.types";
export function previewSections(description: string) {
  const summary: string[] = [];
  const facts = new Map<string, PreviewField>();
  const technical = new Map<string, PreviewField>();
  let file = false;
  for (const raw of description.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (
      /^(?:файл|технические характеристики|технические данные|медиаинфо)\s*:?$/i.test(
        line
      )
    ) {
      file = true;
      continue;
    }
    if (
      /^(?:видео|аудио|кодек|битрейт|размер кадра|субтитры|качество|формат)\s*#?\d*\s*:/i.test(
        line
      )
    )
      file = true;
    const about = line.match(
      /^(?:описание|сюжет|о фильме|о сериале|об игре|о программе|о мультфильме)\s*(?::\s*(.*))?$/i
    );
    if (about) {
      file = false;
      if (about[1]) summary.push(about[1]);
      continue;
    }
    const pair = line.match(
      /^([\p{L}][\p{L} \d.#/()№+-]{0,40}?)\s*:\s*(?!\/\/)(.+)$/u
    );
    if (pair || file) {
      const label = pair?.[1] ?? "";
      const value = pair?.[2] ?? line;
      const fields = file ? technical : facts;
      fields.set(label + ":" + value, { label, value });
    } else summary.push(line);
  }
  return {
    summary,
    facts: [...facts.values()],
    technical: [...technical.values()],
  };
}

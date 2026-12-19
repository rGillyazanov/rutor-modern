const labels: Record<string, string> = {
  b: "Жирный текст",
  i: "Курсив",
  u: "Подчёркивание",
  pre: "Текст с отступами",
  quote: "Цитата",
  ul: "Маркированный список",
  ol: "Нумерованный список",
  url: "Ссылка",
  img: "Изображение",
  hr: "Разделитель",
  screens: "Скриншоты",
  spoiler: "Спойлер",
  hide: "Скрытый текст",
  size: "Размер шрифта",
  color: "Цвет текста",
  font: "Шрифт",
};
export function exampleName(code: string): string {
  if (code.startsWith("[u][b][i]")) return "Сочетание стилей";
  const tag = code.match(/\[([a-z]+)/i)?.[1];
  return labels[tag] ?? tag;
}

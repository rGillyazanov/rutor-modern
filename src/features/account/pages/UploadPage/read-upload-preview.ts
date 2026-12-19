import { readText } from "@/core/site/services/read-text";
import type { UploadPreviewModel } from "@/features/account/pages/UploadPage/types/upload-preview.types";

const headings = "h1,h2,h3,h4,h5,h6";
// The video template uses sample text as actual field values, including inside the generated BBCode.
const sample =
  /^(?:Укажите принятое в России название|Оригинальное название \(для иностранных|Год выпуска \(или годы|Укажите жанры,|Укажите режис[с]?ера|Укажите актеров,|Описание фильма$|Страна происхождения \(|Студия-изготовитель, если|Продолжительность видео, в формате|Тип перевода \(|Кодек видео \(|Укажите качество,|Видеоданные: размер кадра|Аудиоданные, каждая|Языки и типы субтитров$|название или логотип релиз-группы|\[img\]bb-код или прямая ссылка|Вставьте bb-коды скриншотов|Русское \/ Оригинальное \(год\) опции)/i;

export function readUploadPreview(content: Element): UploadPreviewModel | null {
  const header = [...content.querySelectorAll(headings)].find((node) =>
    /^[<«\s]*предпросмотр(?:\s|$)/i.test(readText(node))
  );
  if (!header) return null;
  let source = header.parentElement;
  while (source !== content && readText(source) === readText(header))
    source = source.parentElement;
  if (
    source === content ||
    source.querySelector(
      "#file,#u-type,#descr,input[type=submit],[role=alert]"
    ) ||
    source.hidden ||
    source.style.display === "none"
  )
    return null;

  // Read only a detached copy. Rutor retains ownership of its formatted preview and form.
  const copy = document.implementation
    .createHTMLDocument()
    .importNode(source, true);
  copy.querySelector(headings).remove();
  const heading = copy.querySelector(headings);
  const title = readText(heading);
  heading?.remove();
  const images = [...source.querySelectorAll<HTMLImageElement>("img[src]")]
    .map((image) => image.src)
    .filter((url) => /^https?:\/\//i.test(url));
  const links = new Map(
    [...source.querySelectorAll<HTMLAnchorElement>("a[href]")]
      .filter((a) => /^https?:$/.test(a.protocol))
      .map((a) => [readText(a), a.href])
  );
  for (const node of copy.querySelectorAll(
    "script,style,textarea,.hidewrap,template"
  ))
    node.remove();
  for (const br of copy.querySelectorAll("br")) br.replaceWith("\n");
  for (const block of copy.querySelectorAll("p,div,li,center,tr,blockquote"))
    block.append("\n");
  const invalidTitle =
    /^\[нет названия\]$/i.test(title) ||
    sample.test(title) ||
    title.includes("Оригинальное название (для иностранных");
  let incomplete = invalidTitle;
  let section = "Описание";
  const sections: UploadPreviewModel["sections"] = [];
  for (const raw of copy.textContent.split(/\r?\n/)) {
    const line = raw.replaceAll("\u00a0", " ").trim();
    if (!line) continue;
    if (
      /^(?:Информация о .+|Информация об .+|Файл|О фильме:|Описание:|Технические данные)$/i.test(
        line
      )
    ) {
      section = line.replace(/:$/, "");
      continue;
    }
    const parts = line.match(/^([^:]{1,42}):\s+(.+)$/);
    const label = parts?.[1] ?? "";
    const value = parts?.[2] ?? line;
    const href = links.get(value);
    if (
      sample.test(value) ||
      sample.test(line) ||
      (!href && /^(Официальный сайт|С[еэ]мпл|Скриншоты\s*[+＋]?)$/i.test(line))
    ) {
      incomplete = true;
      continue;
    }
    if (sections.at(-1)?.title !== section)
      sections.push({
        id: section + sections.length,
        title: section,
        rows: [],
      });
    const rows = sections.at(-1).rows;
    rows.push({ id: label + rows.length, label, value, href });
  }
  return {
    source,
    title: invalidTitle ? "" : title,
    images: [...new Set(images)],
    sections,
    incomplete,
  };
}

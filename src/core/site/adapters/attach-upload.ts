import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";
import { readText } from "@/core/site/services/read-text";

export function attachUpload(page: TrackerPage, bridge: DomBridge): void {
  const { content } = page;
  const template = content.querySelector<HTMLSelectElement>("select#u-type");
  if (!template?.options.length) return;

  const remember = content.querySelector<HTMLInputElement>("input#rememberIt");
  const headings = [
    ...content.querySelectorAll("h1,h2,h3,h4,h5,h6,legend,[role=heading]"),
  ];
  const lists = [...content.querySelectorAll("ul,ol")].filter(
    (list) =>
      !list.querySelector("input,textarea,select") &&
      list.compareDocumentPosition(template) & Node.DOCUMENT_POSITION_FOLLOWING
  );
  const rules = [];
  if (lists.length >= 2) {
    const [tips, limits] = lists;
    let intro = tips.parentElement;
    while (
      intro !== content &&
      !intro.contains(template) &&
      !/премодерац/i.test(readText(intro))
    ) {
      intro = intro.parentElement;
    }
    for (const [list, slot, title] of [
      [tips, "upload-tips", "Общие рекомендации"],
      [limits, "upload-limits", "Запрещено к раздаче"],
    ] as const) {
      bridge.setAttribute(list, "data-upload-rules");
      bridge.move(list, slot);
      rules.push({ slot, title });
    }

    if (
      intro !== content &&
      !intro.contains(template) &&
      !intro.querySelector("input,textarea,select,form")
    ) {
      bridge.setAttribute(intro, "data-upload-rules");
      bridge.move(intro, "upload-intro");
      rules.unshift({ slot: "upload-intro", title: "Правила трекера" });
    }
  }

  for (const heading of headings) {
    if (
      /^(?:[<«\s]*правила(?:\s|$)|привет\s|шаблон для|универсальный шаблон)/i.test(
        readText(heading)
      ) ||
      (rules.length &&
        /общие рекомендации|запрещено к раздаче/i.test(readText(heading)))
    )
      bridge.hide(heading);
  }
  page.upload = { content, template, remember, rules };

  // Keep the original selector and its change handlers in the document.
  const header =
    template.closest("h1,h2,h3,h4,header,tr") ?? template.parentElement;
  if (
    header !== content &&
    !header.querySelector("table,textarea,input[type=file],form")
  ) {
    bridge.hide(header);
  }
  bridge.hide(template);
  bridge.hide(remember);
  bridge.hide(remember?.closest("label"));
  bridge.setAttribute(content, "data-upload");
  bridge.move(document.getElementById("ws"), "upload-form");
}

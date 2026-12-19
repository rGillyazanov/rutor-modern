import { readText } from "@/core/site/services/read-text";

export class DescriptionActions {
  readonly presets: HTMLAnchorElement[];
  readonly undo: HTMLAnchorElement;
  readonly format: HTMLAnchorElement;
  readonly separate: HTMLAnchorElement;

  constructor(content: Element) {
    const links = [...content.querySelectorAll<HTMLAnchorElement>("a")];
    this.presets = links.filter((link) =>
      /^для (видео|музыки|игр|аудиокниг|софта|журналов)$/i.test(readText(link))
    );
    this.undo = links.find((link) => /отменить вставку/i.test(readText(link)));
    this.format = links.find((link) => /^форматировать$/i.test(readText(link)));
    this.separate = links.find((link) => /^пробелы$/i.test(readText(link)));
  }

  hideOriginals() {
    const first = this.presets[0];
    if (first) {
      let block = first.parentElement;
      while (
        block.parentElement &&
        !/вставить новую/i.test(readText(block)) &&
        !block.querySelector("input,textarea")
      ) {
        block = block.parentElement;
      }
      if (!block.querySelector("input,textarea,select,form,table"))
        block.setAttribute("data-upload-source", "");
    }
    const row = this.format?.closest("tr") ?? this.format?.closest("td,div,p");
    if (
      row?.contains(this.separate) &&
      !row.querySelector("input:not([type=hidden]),textarea,select,button")
    )
      row.setAttribute("data-upload-source", "");
  }
}

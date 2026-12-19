import type { ReleaseDetails } from "@/core/models/types/release-details.types";
import { getLink } from "@/core/site/adapters/get-link";
import { readReleaseRow } from "@/core/site/services/read-release-row";
import { readText } from "@/core/site/services/read-text";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function attachDetailRows(
  info: ReleaseDetails,
  rows: HTMLTableRowElement[],
  bridge: DomBridge
): void {
  const { move } = bridge;

  for (const row of rows) {
    const label = readText(row.cells[0]);
    const value = row.cells[1];
    const table = row.querySelector<HTMLTableElement>("#index fieldset table");

    if (table) {
      const relatedRows = Array.from(table.rows).filter((relatedRow) =>
        relatedRow.querySelector('a[href*="/torrent/"]')
      );
      const parsed = relatedRows.map((relatedRow) =>
        readReleaseRow(relatedRow)
      );

      if (parsed.length && parsed.every(Boolean)) {
        info.related = parsed;
        info.relatedTitle =
          readText(row.querySelector("legend")) || "Связанные раздачи";
        continue;
      }
    }

    const files = row.querySelector("#displayfiles");

    if (files) {
      const trigger = row.querySelector<HTMLElement>(".button[onclick]");

      if (trigger) {
        const path = trigger
          .getAttribute("onclick")
          .match(/['"](\/descriptions\/\d+\.files)['"]/)?.[1];

        info.files = path
          ? {
              label,
              path,
            }
          : {
              label,
              toggle: () => trigger.click(),
              slot: move(files, "files"),
            };
        continue;
      }
    }

    if (!value) {
      info.fields.push({
        label: "",
        slot: move(row.cells[0], "extra" + info.fields.length, true),
      });
      continue;
    }

    const display = readText(value);

    if (label === "Размер") {
      info.size = display.split(" (")[0];
    }

    if (label === "Категория") {
      info.category = {
        label: display,
        href: getLink(value.querySelector("a")),
      };
    }

    const bookmark = value
      .querySelector('[onclick*="add_bookmark"]')
      ?.getAttribute("onclick")
      .match(/,\s*(\d+)\s*\)/)?.[1];
    const interactive = !!value.querySelector(
      "a,button,input,[onclick],select"
    );

    info.fields.push({
      label,
      display,
      interactive,
      bookmark,
      slot: move(value, "detail" + info.fields.length, true, "rm-value"),
    });
  }
}

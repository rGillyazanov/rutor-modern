import { alignDescription } from "@/core/site/adapters/align-description";
import type { ReleaseDetails } from "@/core/models/types/release-details.types";
import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { attachDetailRows } from "@/core/site/adapters/attach-detail-rows";
import { attachPoster } from "@/core/site/adapters/attach-poster";
import { getLink } from "@/core/site/adapters/get-link";
import { readGuide } from "@/core/site/adapters/read-guide";
import { readText } from "@/core/site/services/read-text";
import { readTrailer } from "@/core/site/services/read-trailer";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function attachDetails(page: TrackerPage, bridge: DomBridge): void {
  const { content, path } = page;
  const { move, hide } = bridge;
  const details = content.querySelector<HTMLTableElement>("#details");
  const download = content.querySelector("#download");
  const canAdapt = details?.rows[0]?.cells.length === 2 && download;

  if (canAdapt) {
    const links = Array.from(download.querySelectorAll("a"));
    const downloadLink = links.find((link) => link.href.includes("/download/"));
    const magnet = links.find((link) => link.protocol === "magnet:");

    if (downloadLink || magnet) {
      const info: ReleaseDetails = {
        download: getLink(downloadLink),
        file: readText(downloadLink),
        magnet: getLink(magnet),
        extras: [],
        fields: [],
        related: [],
        description: "description",
      };
      const rows = [...details.rows];
      const descriptionRow = rows.shift();

      for (const link of links.filter(
        (link) => link !== downloadLink && link !== magnet
      )) {
        if (/addEngine\(/.test(link.getAttribute("onclick") || "")) {
          info.extras.push({
            label: "Поиск из адресной строки",
            search: true,
          });
          continue;
        }

        if (link.hasAttribute("onclick")) {
          info.extras.push({
            label: readText(link),
            invoke: () => link.click(),
          });
        } else if (getLink(link)) {
          info.extras.push({
            label: readText(link),
            href: link.href,
          });
        }
      }

      const description = descriptionRow.cells[1];

      alignDescription(description, bridge);
      info.trailer = readTrailer(page.title, description);
      readGuide(info, description, path);
      attachPoster(info, description, bridge);

      if (
        readText(descriptionRow.cells[0]) ||
        descriptionRow.cells[0].querySelector("img")
      ) {
        info.leading = move(descriptionRow.cells[0], "leading", true);
      }

      move(description, "description", true, "rm-description");
      attachDetailRows(info, rows, bridge);
      page.info = info;
      hide(download);
      hide(details);

      const spacer = download.nextElementSibling;

      if (
        spacer?.matches("table") &&
        !readText(spacer) &&
        !spacer.querySelector("a,img,iframe")
      ) {
        hide(spacer);
      }
    }
  }
}

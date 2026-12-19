import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { readCatalog } from "@/core/site/services/read-catalog";
import { readText } from "@/core/site/services/read-text";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function attachListing(page: TrackerPage, bridge: DomBridge): void {
  const { content, index, path } = page;
  const { hide } = bridge;

  if (page.filter) {
    hide(page.filter);

    const hint = page.filter.nextElementSibling;

    if (hint?.matches("h1") && readText(hint).includes("Минимальная длина")) {
      hide(hint);
    }

    page.empty =
      !!index &&
      !index.querySelector('a[href*="/torrent/"]') &&
      page.groups.length === 0;

    if (page.empty) {
      hide(index);
    }
  }

  if (page.groups.length) {
    index.querySelectorAll(":scope>table,:scope>h2").forEach(hide);

    if (page.pager && index.nextElementSibling?.matches("p")) {
      hide(page.pager);
    }
  }

  if (path === "/categories") {
    page.catalog = readCatalog(content);

    if (
      page.catalog.extra.length ||
      page.catalog.rows.some((category) => category.items.length)
    ) {
      content.querySelectorAll(":scope>h2,:scope>h3").forEach(hide);
    }
  }
}

import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { readBrowsePages } from "@/core/site/services/read-browse-pages";
import { readSearchPages } from "@/core/site/services/read-search-pages";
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

    const search = readSearchPages(index);
    const pagination = page.pager
      ? { pages: readBrowsePages(page.pager) }
      : search;
    const duplicate = index.nextElementSibling;

    if (pagination?.pages.filter((entry) => !entry.href).length === 1) {
      page.pagination = pagination;

      if (search) {
        hide(index);
      } else {
        hide(page.pager);

        if (duplicate?.matches('p[align="center"]:has(a[href*="/browse/"])')) {
          hide(duplicate);
        }
      }
    } else if (
      page.pager &&
      duplicate?.matches('p[align="center"]:has(a[href*="/browse/"])') &&
      page.pager !== duplicate
    ) {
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

import { categories } from "@/core/contents/categories";
import type { Catalog } from "@/core/models/types/catalog.types";

export function readCatalog(content: Element): Catalog {
  const rows = categories.map(
    ([id, slug, label, kind]): Catalog["rows"][number] => ({
      id,
      label,
      kind,
      href: "/" + slug,
      items: [],
    })
  );
  const extra: Catalog["extra"] = [];

  for (const heading of content.querySelectorAll(":scope > h2")) {
    const next = heading.nextElementSibling;

    if (!next?.matches("h3")) {
      continue;
    }

    const destination = heading.querySelector("a")?.pathname;
    const category = rows.find((entry) => entry.href === destination);
    const items = category?.items || [];
    let group = "";

    for (const node of next.childNodes) {
      if (node.nodeType === 3 && node.textContent.trim()) {
        group = node.textContent.trim().replace(/:$/, "");
      }

      if (
        !(node instanceof HTMLAnchorElement) ||
        !node.hasAttribute("href") ||
        node.origin !== location.origin
      ) {
        continue;
      }

      const href = node.pathname + node.search + node.hash;
      let label = node.textContent.trim();

      if (!label) {
        try {
          label = decodeURIComponent(node.pathname.split("/").pop());
        } catch {
          label = node.pathname;
        }
      }

      if (label) {
        items.push({
          label,
          href,
          group,
        });
      }
    }

    if (!category && items.length) {
      extra.push({
        label: items[0].href.startsWith("/browse/") ? "Авторы" : "Релиз-группы",
        items,
      });
    }
  }

  return {
    rows,
    extra,
  };
}

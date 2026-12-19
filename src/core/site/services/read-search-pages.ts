import type { ResultPage } from "@/core/models/types/result-page.types";
import type { ResultPagination } from "@/core/models/types/result-pagination.types";
import { readText } from "@/core/site/services/read-text";

export function readSearchPages(index: Element): ResultPagination | undefined {
  const pager = index.querySelector(":scope > b");

  if (!/^Страницы:/i.test(readText(pager))) {
    return;
  }

  const pages: ResultPage[] = [];

  for (const item of pager.childNodes) {
    const number = Number(readText(item).replace(/^Страницы:/i, ""));

    if (!number) {
      continue;
    }

    const link = item instanceof HTMLAnchorElement ? item : undefined;

    if (
      link &&
      (link.origin !== location.origin || !link.pathname.startsWith("/search/"))
    ) {
      return;
    }

    pages.push({
      number,
      href: link?.href,
    });
  }

  const count = readText(pager.nextSibling).match(
    /Результатов поиска\s+(\d+)/i
  );

  return {
    pages,
    total: Number(count?.[1]) || undefined,
  };
}

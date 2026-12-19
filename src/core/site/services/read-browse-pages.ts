import type { ResultPage } from "@/core/models/types/result-page.types";
import { readText } from "@/core/site/services/read-text";

// Rutor gives the current page as a range without a link. The last range
// can be shorter, so use the first page to calculate the page size.
export function readBrowsePages(pager: Element): ResultPage[] {
  const ranges = Array.from(pager.querySelectorAll("b")).filter((label) =>
    /^\d+\s*-\s*\d+$/.test(readText(label))
  );
  const first = readText(ranges[0]).match(/^1\s*-\s*(\d+)$/);
  const size = Number(first?.[1]);

  if (!size) {
    return [];
  }

  const pages: ResultPage[] = [];

  for (const label of ranges) {
    const [start, end] = readText(label).split("-").map(Number);
    const number = (start - 1) / size + 1;
    const link = label.closest("a");

    if (
      !Number.isInteger(number) ||
      (link &&
        (link.origin !== location.origin ||
          !link.pathname.startsWith("/browse/")))
    ) {
      return [];
    }

    pages.push({
      number,
      range: `${start}–${end}`,
      href: link?.href,
    });
  }

  return pages;
}

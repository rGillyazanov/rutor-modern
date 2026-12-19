import type { CategoryDefinition } from "@/core/models/types/category-definition.types";
import type { ReleaseRow } from "@/core/models/types/release-row.types";
import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { findCategory } from "@/core/site/services/find-category";
import { readReleaseRow } from "@/core/site/services/read-release-row";
import { readText } from "@/core/site/services/read-text";
import { yieldToBrowser } from "@/shared/lib/yield-to-browser";

const YIELD_INTERVAL_MS = 12;

export async function readReleaseGroups(
  index: Element,
  category: CategoryDefinition | undefined
): Promise<TrackerPage["groups"]> {
  const tables = [
    ...(index?.querySelectorAll<HTMLTableElement>(":scope > table") || []),
  ];
  const groups: TrackerPage["groups"] = [];
  let deadline = performance.now() + YIELD_INTERVAL_MS;

  for (const table of tables) {
    const heading = table.previousElementSibling?.matches("h2")
      ? table.previousElementSibling
      : null;
    const href = heading?.querySelector("a")?.getAttribute("href");
    const groupCategory = findCategory(href);
    const rows: ReleaseRow[] = [];

    for (const row of Array.from(table.rows)) {
      if (!row.querySelector('a[href*="/torrent/"]')) {
        continue;
      }

      rows.push(readReleaseRow(row, groupCategory?.[3] || category?.[3]));

      if (performance.now() >= deadline) {
        await yieldToBrowser();
        deadline = performance.now() + YIELD_INTERVAL_MS;
      }
    }

    groups.push({
      label: groupCategory?.[2] || readText(heading),
      href,
      rows,
    });
  }

  // Unknown table formats must keep the original markup.
  if (
    groups.some(
      (group) => !group.rows.length || group.rows.some((release) => !release)
    )
  ) {
    groups.length = 0;
  }

  return groups;
}

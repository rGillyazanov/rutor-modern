import type { ReleaseRow } from "@/core/models/types/release-row.types";
import type { categoryPresentation } from "@/core/contents/category-presentation";
import { describeRelease } from "@/core/site/services/describe-release";
import { readText } from "@/core/site/services/read-text";
import { parseTrackerDate } from "@/shared/lib/parse-tracker-date";

export function readReleaseRow(
  row: HTMLTableRowElement,
  known?: keyof typeof categoryPresentation
): ReleaseRow | null {
  const cells = Array.from(row.cells);
  const link = row.querySelector<HTMLAnchorElement>('a[href*="/torrent/"]');
  const download = row.querySelector<HTMLAnchorElement>(
    'a.downgif,a[href*="/download/"]'
  );
  const magnet = row.querySelector<HTMLAnchorElement>('a[href^="magnet:"]');
  const size = readText(cells.at(-2));
  const date = readText(cells[0]);
  const name = readText(link);

  if (!link || !name || cells.length < 4 || (!download && !magnet)) {
    return null;
  }

  const unit = size.match(/[kmgt]b/i)?.[0].toLowerCase();

  return {
    name,
    ...describeRelease(name, known),
    url: link.href,
    download: download?.href,
    magnet: magnet?.href,
    comments: cells.length === 5 ? readText(cells[2]) : "",
    date,
    time: parseTrackerDate(date)?.time || 0,
    size,
    bytes:
      parseFloat(size.replace(",", ".")) *
      1024 ** ["b", "kb", "mb", "gb", "tb"].indexOf(unit),
    seeds: parseInt(readText(row.querySelector(".green")), 10) || 0,
    leeches: parseInt(readText(row.querySelector(".red")), 10) || 0,
  };
}

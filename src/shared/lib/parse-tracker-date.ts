import { monthNames } from "@/shared/contents/month-names";
import { shortMonths } from "@/shared/contents/short-months";

import type { TrackerDate } from "@/shared/types/tracker-date.types";

// Keep the local wall-clock time supplied by the tracker.
export function parseTrackerDate(value: string): TrackerDate | null {
  const match = value
    ?.trim()
    .toLowerCase()
    .match(
      /^(\d{1,2})[-. ](\d{1,2}|[а-яё]+)\.?([- .](\d{4}|\d{2}))?(?:[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?(?:\s*\(.*\))?$/u
    );

  if (!match) {
    return null;
  }

  const [, dayText, monthText, , yearText, hours, minutes, seconds] = match;
  const day = +dayText;
  const month =
    Number(monthText) ||
    shortMonths.indexOf(monthText === "мая" ? "май" : monthText.slice(0, 3)) +
      1;
  const year = yearText
    ? (yearText.length === 2 ? 2000 : 0) + Number(yearText)
    : null;

  if (
    !month ||
    month > 12 ||
    !day ||
    day > new Date(Date.UTC(year || 2000, month, 0)).getUTCDate() ||
    +hours > 23 ||
    +minutes > 59 ||
    +seconds > 59
  ) {
    return null;
  }

  const pad = (part: number | string) => String(part).padStart(2, "0");

  const clock = hours ? " " + pad(hours) + ":" + minutes : "";
  const date =
    day +
    " " +
    (month === 5 ? "мая" : shortMonths[month - 1]) +
    (year ? " " + year : "");
  const full =
    day +
    " " +
    monthNames[month - 1] +
    (year ? " " + year : "") +
    clock +
    (seconds ? ":" + seconds : "");

  return {
    label: date + (clock ? "," : "") + clock,
    full,
    iso:
      (year ? year + "-" : "") +
      pad(month) +
      "-" +
      pad(day) +
      (year && hours
        ? "T" + clock.trim() + (seconds ? ":" + seconds : "")
        : ""),
    time: year
      ? Date.UTC(
          year,
          month - 1,
          day,
          +hours || 0,
          +minutes || 0,
          +seconds || 0
        )
      : 0,
  };
}

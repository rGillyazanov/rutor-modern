import { formatSearchDate } from "@/features/catalog/services/format-search-date";

export function parseSearchDate(text: string): Date | undefined {
  const match = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(text);

  if (!match) {
    return;
  }

  const date = new Date(+match[3], +match[2] - 1, +match[1]);

  if (formatSearchDate(date) === text) {
    return date;
  }
}

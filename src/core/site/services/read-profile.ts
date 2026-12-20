import type { UserProfile } from "@/core/models/types/user-profile.types";
import { profileSection } from "@/core/site/services/profile-section";
import { readReleaseRow } from "@/core/site/services/read-release-row";
import { readText } from "@/core/site/services/read-text";

export function readProfile(
  content: Element,
  publicPage = false
): UserProfile | undefined {
  if (!content || content.querySelector("form, input, textarea, select"))
    return;

  const text = readText(content);
  const fields = text.match(
    /Имя\s*:\s*(.+?)\s*Ранг\s*:\s*(.+?)\s*Дата регистрации\s*:\s*(\d{1,2}[-.]\d{1,2}[-.]\d{4}(?: \d{1,2}:\d{2}(?::\d{2})?)?)/iu
  );
  if (!fields) return;

  const links: UserProfile["links"] = {};

  for (const anchor of content.querySelectorAll("a[href]")) {
    const href = anchor.getAttribute("href");
    if (!URL.canParse(href, location.origin)) continue;
    const url = new URL(href, location.origin);
    if (url.origin !== location.origin) continue;

    const section = profileSection(url);
    if (section) links[section] = url.pathname + url.search + url.hash;
  }

  if (!publicPage && !Object.keys(links).length) return;

  const moderation: UserProfile["moderation"] = [];
  const rows = new Set<HTMLTableRowElement>();

  for (const link of content.querySelectorAll('a[href*="/torrent/"]')) {
    const row = link.closest("tr");
    if (!row || !/на модерации/i.test(text)) return;
    rows.add(row);
  }

  for (const row of rows) {
    const release = readReleaseRow(row);
    if (!release) return;
    moderation.push(release);
  }

  return {
    name: fields[1],
    rank: fields[2],
    registered: fields[3],
    links,
    publicPage,
    moderation,
  };
}

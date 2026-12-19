import type { UserProfile } from "@/core/models/types/user-profile.types";
import { profileSection } from "@/core/site/services/profile-section";
import { readText } from "@/core/site/services/read-text";

export function readProfile(content: Element): UserProfile | undefined {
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

  if (!Object.keys(links).length) return;

  return { name: fields[1], rank: fields[2], registered: fields[3], links };
}

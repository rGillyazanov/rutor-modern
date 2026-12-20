import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { profileSection } from "@/core/site/services/profile-section";
import { readProfile } from "@/core/site/services/read-profile";
import { readText } from "@/core/site/services/read-text";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function attachProfile(page: TrackerPage, bridge: DomBridge): void {
  const { path, content } = page;
  if (page.auth) return;

  const publicPage = /^\/profile\/\d+$/.test(path);
  if (path === "/profile" || path === "/profile.php" || publicPage) {
    page.profile = readProfile(content, publicPage);
    if (page.profile) bridge.hide(content);
    return;
  }

  const section = profileSection(new URL(location.href));
  if (!section) return;
  if (
    content.querySelector(
      "form:not(:has(#category_id)), textarea, [role=alert]"
    )
  )
    return;

  const hasResults = page.groups.length || page.messages?.length;
  const hasRecords = content.querySelector(
    'a[href*="/torrent/"], .c_t, tr.c_h'
  );
  const original = readText(content).split("Файлы для обмена")[0];
  if (
    /доступ запрещ[её]н|ошибка доступа|войдите на сайт|нет прав/i.test(original)
  )
    return;
  const empty =
    !hasRecords &&
    !hasResults &&
    (page.empty ||
      !original ||
      /Предв\.|Пиры|нет (?:закладок|комментариев|раздач)|пока нет|ничего не найдено/i.test(
        original
      ));

  // Keep unfamiliar results, permission notices and edit forms available.
  if (!hasResults && !empty) return;

  page.section = section;
  page.empty = empty;
  const pager: TrackerPage["sectionPager"] = {};
  for (const anchor of content.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    if (
      anchor.origin !== location.origin ||
      profileSection(new URL(anchor.href)) !== section
    )
      continue;
    const label = readText(anchor);
    if (label.includes("Предв.")) pager.previous = anchor.href;
    if (label.includes("След.")) pager.next = anchor.href;
  }

  if (!page.pagination && (pager.previous || pager.next))
    page.sectionPager = pager;
  bridge.hide(content);
}

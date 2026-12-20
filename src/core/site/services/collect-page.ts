import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { findCategory } from "@/core/site/services/find-category";
import { readReleaseGroups } from "@/core/site/services/read-release-groups";
import { readText } from "@/core/site/services/read-text";

export async function collectPage(): Promise<TrackerPage | undefined> {
  const path = location.pathname.replace(/\/$/, "") || "/";
  const content = document.querySelector("#ws #content");

  if (!content || !document.querySelector('#menu a[href="/top"]')) {
    return;
  }

  const index = content.querySelector(":scope > #index");
  const search =
    content.querySelector<HTMLInputElement>("#inputtext_id")?.value;
  const filter = content.querySelector("#category_id")?.closest("fieldset");
  const category = findCategory(path);
  const home = path === "/" || path === "/index.php" || path === "/new";
  let title = home
    ? "Новые раздачи"
    : path === "/top"
      ? "Топ раздач"
      : path === "/latest_comments"
        ? "Комментарии"
        : category?.[2] || document.title.split(" :: ").at(-1);

  if (search) {
    title = "Поиск «" + search + "»";
  }

  const groups = await readReleaseGroups(index, category);
  const mode = index
    ?.querySelector('a[href*="setdefault"]')
    ?.getAttribute("href");
  const news = [
    ...document.querySelectorAll<HTMLAnchorElement>(
      "#news_table .news_title a"
    ),
  ].map((link) => ({
    url: link.href,
    title: readText(link),
    date: readText(link.closest("tr").cells[0]),
  }));
  const pager = content.querySelector(
    'p[align="center"]:has(a[href*="/browse/"])'
  );

  return {
    content,
    path,
    groups,
    index,
    filter,
    mode,
    title,
    home,
    news,
    search,
    category,
    pager,
  };
}

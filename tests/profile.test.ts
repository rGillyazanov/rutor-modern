// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";

import { attachContent } from "@/core/site/adapters/attach-content";
import { collectPage } from "@/core/site/services/collect-page";
import { readProfile } from "@/core/site/services/read-profile";
import { fetchProfileName } from "@/features/account/api/fetch-profile-name";

afterEach(() => {
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/");
  document.body.replaceChildren();
});

it.each([
  "<form><textarea>Правка</textarea></form>",
  "<p>Ошибка доступа</p>",
  "<p>Неизвестный ответ сервера</p>",
  '<table><tr><td><a href="/torrent/1">Раздача с нестандартной строкой</a></td></tr></table>',
])("keeps unfamiliar profile content and notices visible: %s", async (html) => {
  history.replaceState(null, "", "/b.php?uploaded_by=42");
  document.body.innerHTML = `<div id="menu"><a href="/top">Топ</a></div>
    <div id="ws"><div id="content">${html}</div></div>`;
  const page = await collectPage();
  attachContent(page, document.createElement("div"));
  expect(page.section).toBeUndefined();
  expect(page.content.hasAttribute("data-rm-hidden")).toBe(false);
  page.detach();
});

it("ignores external links, incomplete profiles and edit forms", () => {
  const box = document.createElement("div");
  expect(readProfile(box)).toBeUndefined();
  box.innerHTML =
    'Имя: User Ранг: Участник Дата регистрации: 01-01-2024 <a href="https://example.org/bookmarks.php">Чужая ссылка</a><a href="https://[">Ссылка</a>';
  expect(readProfile(box)).toBeUndefined();
  box.innerHTML += '<a href="/bookmarks.php">Закладки</a>';
  expect(readProfile(box)?.links).toEqual({ bookmarks: "/bookmarks.php" });
  box.innerHTML += "<form></form>";
  expect(readProfile(box)).toBeUndefined();
});

it("rejects a redirected login page instead of displaying a stale nickname", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, redirected: true })
  );
  expect(await fetchProfileName(new AbortController().signal)).toBeNull();
});

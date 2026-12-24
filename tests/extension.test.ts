import { it, beforeAll, afterAll, expect, afterEach } from "vitest";
import { type Page, type BrowserContext, chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";
import { categories } from "@/core/contents/categories";

import { deferred } from "./deferred";

const ext = process.env.RM_DIST || path.resolve("dist");
let ctx: BrowserContext,
  pg: Page,
  files = 0,
  mode = "ok",
  popupURL: string;
const errors: string[] = [];
const row = (i: number) =>
  '<tr><td>12 дек 25</td><td><a href="/torrent/' +
  i +
  '">Пример ' +
  i +
  ' (2025) MP3</a><a href="/download/' +
  i +
  '"></a><a href="magnet:?xt=test"></a></td><td>1 GB</td><td><span class="green">' +
  i +
  "</span></td></tr>";
const home =
  '<div id="index"><table>' +
  Array.from({ length: 125 }, (_, i) => row(i)).join("") +
  "</table></div>";
const search =
  '<fieldset><input id="inputtext_id"><select id="category_id"><option value="0">Все</option></select></fieldset>';
const comments =
  '<div id="bolder"><table><tr class="c_h"><td><b id="c_42">Автор</b></td><td>Вчера</td></tr><tr><td class="c_t">Текст комментария</td></tr></table></div>';
const detail =
  `<div id="download"><a href="/download/1">Файл</a></div>
<table id="details"><tr><td></td><td><b>Кинематограф</b> и архитектура</td></tr>
<tr><td>Добавлен</td><td>19-01-2038 6:14:07 (-349794595 секунд назад)</td></tr>
<tr><td>Оценка</td><td>8.9 из 10 (70 голосов, самая низкая оценка - 1)</td></tr>
<tr><td>Размер</td><td>1 GB (112345 Bytes)</td></tr>
<tr><td>Добавить в</td><td><span onclick="add_bookmark($(this), 1);">закладки</span></td></tr>
<tr><td><span class="button" onclick="$('#filelist').load('/descriptions/1.files');">Файлы (1)</span></td><td><div id="displayfiles"></div></td></tr>
<tr><td colspan="2"><div id="index"><fieldset><legend>Связанные раздачи</legend><table>` +
  row(4) +
  "</table></fieldset></div></td></tr></table>" +
  comments;
const login =
  "<table><tr><td>" +
  ["login", "register", "recover1"]
    .map((k) => '<form method="post" action="users.php?' + k + '"></form>')
    .join("") +
  "</td></tr></table>";
const catalog =
  '<h2><a href="/kino">Кино</a></h2><h3>' +
  Array.from(
    { length: 6 },
    (_, i) => '<a href="/tag/1/' + i + '">Жанр ' + i + "</a>"
  ).join("") +
  "</h3>";
const thread =
  '<div id="bolder"><table>' +
  Array.from(
    { length: 140 },
    (_, i) =>
      '<tr class="c_h"><td><b id="c_' +
      i +
      '">Автор</b></td></tr><tr><td class="c_t">Сообщение ' +
      i +
      "</td></tr>"
  ).join("") +
  "</table></div>";
const newsTable =
  '<table id="news_table"><tr><td>22-Апр</td><td class="news_title"><a target="_blank" href="/torrent/1">Путеводитель по RUTOR.is: Правила, Руководства, Секреты</a></td></tr></table>';
const profileLinks = [
  "/profile/42/comments",
  "/profile/42/upload_comments",
  "/profile/42/bookmark_comments",
  "/b.php?uploaded_by=42",
  "/browse/0/0/42/0",
  "/bookmarks.php",
];
const profile = `<fieldset><legend>Данные о пользователе</legend>
  <table><tr><td>Имя:</td><td>ТестовыйНик</td></tr>
  <tr><td>Ранг:</td><td>Участник</td></tr>
  <tr><td>Дата регистрации:</td><td>19-12-2026 22:25:18</td></tr></table></fieldset>
  <fieldset>${profileLinks.map((href) => `<a href="${href}">Раздел</a>`).join("")}</fieldset>`;
const pageArrows = "<p><b>&lt;&lt; Предв.</b> <b>След. &gt;&gt;</b></p>";
const emptyListing =
  '<div id="index"><table><tr><td>Добавлен</td><td>Название</td><td>Размер</td><td>Пиры</td></tr></table></div>';
const pages: Record<string, string> = {
  "/bb.php":
    '<table><tr><td>Код</td><td>Вид</td></tr><tr><td>[b]текст[/b]</td><td><b>текст</b></td></tr><tr><td>[u][b][i]все[/i][/b][/u]</td><td><b>все</b></td></tr><tr><td>:-)</td><td><img src="//cdnbunny.org/t/smilies/smile1.gif"></td></tr><tr><td>:yes:</td><td><img src="//cdnbunny.org/t/smilies/yes.gif"></td></tr><tr><td>;-)</td><td>;-)</td></tr></table>',
  "/profile.php": profile,
  "/bookmarks.php": emptyListing + "<p>Примечание: не более 100 закладок</p>",
  "/b.php": pageArrows + emptyListing + pageArrows,
  "/browse/0/0/42/0":
    search.replace('<input id="inputtext_id">', "") +
    pageArrows +
    emptyListing +
    pageArrows,
  "/profile/42/comments": pageArrows + pageArrows,
  "/profile/42/upload_comments": pageArrows + pageArrows,
  "/profile/42/bookmark_comments": pageArrows + pageArrows,
  "/news": newsTable + home,
  "/thread": thread,
  "/search/": search,
  "/categories": catalog,
  "/browse/": search.replace('<input id="inputtext_id">', ""),
  "/users.php": login,
  "/torrent/1": detail,
  "/latest_comments": comments,
};
beforeAll(async () => {
  const win = path.join(
    process.env.LOCALAPPDATA || "",
    "ms-playwright/chromium-1255/chrome-win64/chrome.exe"
  );
  ctx = await chromium.launchPersistentContext("", {
    headless: true,
    ignoreDefaultArgs: ["--hide-scrollbars"],
    executablePath:
      process.env.CHROME_FOR_TESTING ||
      (fs.existsSync(win) ? win : chromium.executablePath()),
    args: ["--disable-extensions-except=" + ext, "--load-extension=" + ext],
  });
  if (process.env.RM_HITS)
    ctx.on("console", (message) => {
      const text = message.text();
      if (text.startsWith("rm:coverage:"))
        fs.writeFileSync(
          path.join(process.env.RM_HITS, crypto.randomUUID() + ".json"),
          text.slice("rm:coverage:".length)
        );
    });
  pg = ctx.pages()[0];
  pg.setDefaultTimeout(2800);
  pg.on("pageerror", (e) => errors.push(e.message));
  pg.on("console", (m) => {
    if (m.text().startsWith("Rutor Modern")) errors.push(m.text());
  });
  await pg.goto("chrome://extensions/");
  const id = await pg
    .locator("extensions-item")
    .filter({ hasText: "Rutor Modern" })
    .getAttribute("id", { timeout: 10000 });
  popupURL = "chrome-extension://" + id + "/popup.html";
  await ctx.route("https://cdnbunny.org/t/smilies/**", (r) => r.abort());
  await ctx.route(/^https:\/\/(?:www\.)?rutor\.(?:info|is)\//, async (r) => {
    const pathname = new URL(r.request().url()).pathname;
    if (pathname.startsWith("/images/")) {
      if (pathname.endsWith("missing.jpg")) return r.abort();
      if (pathname.endsWith("poster.jpg"))
        await new Promise((resolve) => setTimeout(resolve, 560));
      return r.fulfill({
        path: path.join(
          ext,
          pathname.endsWith("flag.png") ? "16.png" : "128.png"
        ),
        contentType: "image/png",
      });
    }
    if (pathname.endsWith(".files")) {
      files++;
      await new Promise((res) => setTimeout(res, 240));
      return r.fulfill({
        status: mode === "fail" ? 500 : 200,
        body:
          mode === "empty" ? "" : "<tr><td>Example.txt</td><td>3 KB</td></tr>",
      });
    }
    if (pathname === "/bookmarks.php" && !r.request().isNavigationRequest())
      return r.fulfill({
        body: r.request().postData()?.includes("torrent_id=1") ? "3" : "0",
      });
    if (
      !r.request().isNavigationRequest() &&
      pathname !== "/edit.php" &&
      pathname !== "/bb.php" &&
      !pathname.startsWith("/comment/")
    )
      return r.abort();
    return r.fulfill({
      contentType: "text/html; charset=utf-8",
      body:
        '<!doctype html><html><head><title>Rutor :: Тест</title></head><body><div id="all"><div id="menu_right_side"></div><div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content">' +
        (pages[pathname] || home) +
        "</div></div></div></body></html>",
    });
  });
}, 20000);
afterAll(async () => ctx?.close());
afterEach(async () => {
  if (process.env.RM_HITS)
    await pg.evaluate(() => window.dispatchEvent(new Event("rm:collect")));
  expect(errors.splice(0)).toEqual([]);
});
async function expectBackdrop() {
  expect(
    await pg
      .locator('[data-slot="dialog-overlay"],[data-slot="sheet-overlay"]')
      .evaluate((el) => getComputedStyle(el).backgroundColor)
  ).toBe("rgba(0, 0, 0, 0.85)");
}
async function go(url = "/", width = 1366) {
  await pg.setViewportSize({ width, height: 820 });
  await pg.goto("https://rutor.info" + url, { waitUntil: "domcontentloaded" });
  await pg.locator("#rm-main").waitFor();
}
it.each(["rutor.info", "www.rutor.info", "rutor.is", "www.rutor.is"])(
  "mounts the extension on %s and stays on the current mirror",
  async (host) => {
    await pg.goto("https://" + host + "/", { waitUntil: "domcontentloaded" });
    await pg.locator("#rm-main").waitFor();
    expect(await pg.locator(".brand-label .caption").textContent()).toBe(host);
    await pg.locator('[data-slot="sidebar-content"] a[href="/top"]').click();
    await pg.waitForURL("https://" + host + "/top");
  }
);
async function setEngineForTest(uiMode: string) {
  const popup = await ctx.newPage();
  try {
    await popup.goto(popupURL);
    await popup.evaluate(
      (mode) => chrome.storage.local.set({ uiMode: mode }),
      uiMode
    );
  } finally {
    await popup.close();
    await pg.bringToFront();
  }
}

function itInBothModes(name: string, run: () => Promise<void>) {
  it.each(["shadcn", "animate"])(
    name + " (%s)",
    async (mode) => {
      await setEngineForTest(mode);
      try {
        await run();
      } finally {
        if (mode === "animate") await setEngineForTest("shadcn");
      }
    },
    25000
  );
}

const btn = (name: string) => pg.getByRole("button", { name, exact: true });
const click = (label: string) =>
  pg
    .locator('[aria-label="' + label + '"]')
    .first()
    .click();
const fits = async () =>
  expect(
    await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  ).toBe(true);
const editForm = `<form method="post" action="/edit.php" onsubmit="event.preventDefault();document.body.dataset.saved=new URLSearchParams(new FormData(this,event.submitter)).toString()">
  <input type="hidden" name="token" value="keep">
  <table>
    <tr><td>Название</td><td><input name="name" value="Фильм"></td></tr>
    <tr><td>Описание</td><td><textarea name="descr">Описание фильма</textarea>
      <a href="#txt2format" onclick="this.closest('table').querySelector('textarea').value+='!';return false">Форматировать</a></td></tr>
    <tr><td>Категория</td><td><select name="category" id="select_category"><option value="1">Фильмы</option><option value="2">Софт</option></select></td></tr>
    <tr><td>Ник</td><td><input type="checkbox" name="owner"></td></tr>
    <tr><td>Похожие раздачи</td><td><input name="similar"></td></tr>
    <tr><td><input type="submit" name="send" value="Редактировать"></td></tr>
  </table></form><fieldset><legend>Информация</legend>INFO-HASH: abcd</fieldset>`;

it("edits a release only through its own Rutor action and preserves the original POST", async () => {
  pages["/torrent/123456"] =
    detail +
    '<div id="cem"><a href="/edit.php?edit=42">Чужая</a><a href="https://example.org/edit.php?edit=123456">Внешняя</a></div>';
  pages["/edit.php"] = editForm;
  await go("/torrent/123456");
  const edit = btn("Редактировать");
  expect(await edit.count()).toBe(0);
  await pg.locator("#cem").evaluate((actions) => {
    const link = document.createElement("a");
    link.href = "/edit.php?edit=123456";
    actions.append(link);
  });
  await edit.click();
  const title = pg.locator("#edit-title");
  const body = pg.getByLabel("Описание раздачи", { exact: true });
  const save = btn("Сохранить изменения");
  expect(await title.inputValue()).toBe("Фильм");
  expect(await btn("К раздаче").getAttribute("href")).toBe("/torrent/123456");
  await title.fill(" ");
  await save.click();
  await pg.getByText("Укажите название раздачи.").waitFor();
  await title.fill("Пример");
  await body.fill("");
  await save.click();
  await pg.getByText("Добавьте описание раздачи.").waitFor();
  await body.fill("https://rutor.info/top");
  await body.selectText();
  await btn("Ссылка").click();
  expect(await pg.getByLabel("Адрес ссылки").inputValue()).toBe(
    "https://rutor.info/top"
  );
  await btn("Вставить").click();
  expect(await body.inputValue()).toBe("[url]https://rutor.info/top[/url]");
  await body.fill("Текст");
  await body.selectText();
  await btn("Жирный").click();
  await btn("Форматировать").click();
  await pg.getByRole("tab", { name: "Предпросмотр" }).click();
  expect(
    await pg.getByLabel("Предпросмотр раздачи").locator("strong").innerText()
  ).toBe("Текст");
  await pg.getByRole("tab", { name: "Описание" }).click();
  expect(await body.inputValue()).toBe("[b]Текст[/b]!");
  await pg.getByRole("combobox", { name: "Категория" }).click();
  await pg.getByRole("option", { name: "Софт" }).click();
  const owner = pg.getByRole("switch", { name: "Показывать ник" });
  expect(await owner.getAttribute("aria-checked")).toBe("false");
  await owner.click();
  await pg.getByText("Ник виден в карточке раздачи.").waitFor();
  await owner.click();
  await pg.getByLabel("Похожие раздачи").fill("Программа");
  await btn("Информация о торренте").click();
  await pg.getByText("INFO-HASH: abcd").waitFor();
  const original = pg.locator('input[name="name"]');
  await original.evaluate((el: HTMLInputElement) =>
    el.setCustomValidity("Ошибка")
  );
  await save.click();
  await pg.getByText("Проверьте значения полей перед сохранением.").waitFor();
  expect(await pg.locator("body").getAttribute("data-saved")).toBeNull();
  await original.evaluate((el: HTMLInputElement) => el.setCustomValidity(""));
  await save.click();
  const data = new URLSearchParams(
    await pg.locator("body").getAttribute("data-saved")
  );
  expect(Object.fromEntries(data)).toEqual({
    token: "keep",
    name: "Пример",
    descr: "[b]Текст[/b]!",
    category: "2",
    similar: "Программа",
    send: "Редактировать",
  });
  await pg.setViewportSize({ width: 320, height: 780 });
  await fits();
}, 20000);

it("preserves unfamiliar release forms, server errors and verification fields", async () => {
  for (const extra of [
    '<textarea name="new"></textarea>',
    '<input name="captcha">',
    '<div class="error">Ошибка</div>',
  ]) {
    pages["/edit.php"] = editForm.replace("</form>", extra + "</form>");
    await go("/edit.php?edit=123456");
    expect(await pg.locator("#edit-title").count()).toBe(0);
    expect(await pg.locator("#select_category").isVisible()).toBe(true);
  }
  pages["/edit.php"] = editForm.replace(
    'name="send"',
    'name="send" formaction="https://example.org/save"'
  );
  await go("/edit.php?edit=123456");
  expect(await pg.locator("#select_category").isVisible()).toBe(true);
  pages["/edit.php"] = editForm;
});

it("searches the word filter without duplicates or unrelated content", async () => {
  pages["/filter.php"] =
    "<h2>В описании запрещено использовать</h2>one<br>two<br>one<br><center>other</center>";
  await go("/filter.php", 320);
  const search = pg.getByLabel("Поиск по списку");
  await search.fill("ONE");
  await pg.getByText("1 из 2").waitFor();
  await search.fill("other");
  await btn("Сбросить фильтры").click();
  await pg.getByText("2 из 2").waitFor();
  await fits();
});

it("keeps local lists private and shows the release moderation queue", async () => {
  pages["/profile/42"] = profile.split("</fieldset>")[0] + "</fieldset>";
  await go("/profile/42");
  await pg.getByText("Профиль пользователя").waitFor();
  expect(await btn("Выйти").count()).toBe(0);
  expect(await pg.locator("#rm-main").innerText()).not.toContain(
    "Скачать позже"
  );
  const software = row(88).replace("MP3", "PC | Расширение для Google Chrome");
  pages["/profile/42"] =
    profile + "<h2>Торренты на модерации:</h2><table>" + software + "</table>";
  await go("/profile/42");
  expect(await pg.locator("#rm-main").innerText()).toContain("Софт");
  await go("/profile/42", 375);
  await pg.getByRole("heading", { name: /На модерации/ }).waitFor();
  await pg.locator('#rm-main a[href*="/torrent/88"]').first().waitFor();
  await fits();
});

it.each(["/profile", "/profile/"])(
  "shows personal lists and moderation on %s",
  async (path) => {
    pages[path] =
      profile + "<h2>Торренты на модерации:</h2><table>" + row(88) + "</table>";
    await go(path, 375);
    const main = pg.locator("#rm-main");
    await main.getByText("Мой профиль", { exact: true }).waitFor();
    await main.getByRole("heading", { name: /На модерации/ }).waitFor();
    await main.getByRole("heading", { name: "Отслеживание серий" }).waitFor();
    await main.getByRole("heading", { name: "Скачать позже" }).waitFor();
    expect(await main.locator("nav a").count()).toBe(6);
    expect(await pg.locator("#content").isVisible()).toBe(false);
    await fits();
  }
);

it("shows the profile name without an avatar and links to six empty sections", async () => {
  await go("/profile.php");
  await pg.getByRole("heading", { name: "ТестовыйНик" }).waitFor();
  expect(await pg.locator('[data-slot="sidebar-footer"]').count()).toBe(0);
  expect(await btn("Выйти").getAttribute("href")).toBe("/users.php?logout");
  expect(await pg.locator("#rm-main time").innerText()).toContain(
    "19 дек 2026"
  );
  for (const href of profileLinks) {
    await pg.locator(`#rm-main nav a[href="${href}"]`).click();
    await pg.waitForURL("https://rutor.info" + href);
    await pg.locator('[data-slot="empty-title"]').waitFor();
    expect(await pg.locator('[data-slot="empty"]').count()).toBe(1);
    expect(await pg.locator("#content").isVisible()).toBe(false);
    if (href.startsWith("/browse/")) {
      await btn("Фильтры").click();
      await btn("Показать раздачи").waitFor();
    }
    await pg
      .locator("#rm-main")
      .getByRole("link", { name: "Мой профиль" })
      .click();
    await pg.waitForURL("https://rutor.info/profile.php");
  }
  await pg.setViewportSize({ width: 320, height: 820 });
  await pg.locator("#rm-main nav").first().waitFor();
  await fits();
});

it.each([320, 1366])(
  "keeps the only account link in the header at %i px",
  async (width) => {
    await go("/news", width);
    const account = pg
      .locator(".page-bar")
      .getByRole("link", { name: "Профиль", exact: true });
    const login = pg
      .locator(".page-bar")
      .getByRole("link", { name: "Войти", exact: true });
    await login.waitFor();
    expect(await login.getAttribute("href")).toBe("/users.php");
    await pg.evaluate(() => {
      document.querySelector("#menu_right_side").innerHTML =
        '<a href="/profile.php">Профиль</a>';
    });
    await account.waitFor();
    expect(await account.getAttribute("href")).toBe("/profile.php");
    expect(
      await pg.locator('[data-slot="sidebar"] a[href="/profile.php"]').count()
    ).toBe(0);
    await fits();
    await pg.evaluate(() =>
      document.querySelector("#menu_right_side").replaceChildren()
    );
    await login.waitFor();
  }
);

it("preserves populated profile comments, listing filters and pager links", async () => {
  pages["/profile/42/comments/1"] =
    '<p><a href="/profile/42/comments">Предв.</a><a href="/profile/42/comments/2">След.</a></p>' +
    comments;
  await go("/profile/42/comments/1");
  await expect
    .poll(() => pg.locator(".rm-message").innerText())
    .toBe("Текст комментария");
  expect(await pg.locator('[aria-label="Страницы профиля"] a').count()).toBe(2);
  const original = pages["/b.php"];
  try {
    pages["/b.php"] = home;
    await go("/b.php?uploaded_by=42");
    await btn("Сиды").click();
    expect(new URL(pg.url()).searchParams.get("uploaded_by")).toBe("42");
    await pg.locator('.entrytitle[href$="/124"]').waitFor();
  } finally {
    pages["/b.php"] = original;
  }
});

it("opens an actual subcategory, follows category titles and tags in the same tab", async () => {
  await go();
  const films = btn("Подкатегории раздела Фильмы");
  expect(await films.getAttribute("aria-expanded")).toBe("true");
  await films.click();
  await films.click();
  await pg.getByRole("link", { name: "Наши фильмы", exact: true }).click();
  await pg.waitForURL("**/nashe_kino");
  await pg.locator('a[href="/categories"]').first().click();
  await pg.locator(".category").first().waitFor();
  expect(
    await pg
      .locator(".category [data-slot=card-title] a")
      .evaluateAll((nodes) =>
        nodes.map((a) => (a as HTMLAnchorElement).pathname)
      )
  ).toEqual(categories.map((c) => "/" + c[1]));
  await btn("Ещё 2").click();
  await pg.locator('.category a[href="/tag/1/5"]').click();
  await pg.waitForURL("**/tag/1/5");
  expect(ctx.pages()).toHaveLength(1);
});
it("aligns the category arrows and rotates just the expanded triggers", async () => {
  await go("/kino");
  const arrows = pg.locator(".category-toggle");
  await arrows.last().waitFor();
  const positions = await arrows.evaluateAll((elements) =>
    elements.map((button) => {
      const icon = button.querySelector("svg").getBoundingClientRect();
      const row = button.previousElementSibling.getBoundingClientRect();
      return {
        x: icon.left + icon.width / 2,
        offset: Math.abs(icon.top + icon.height / 2 - row.top - row.height / 2),
      };
    })
  );
  expect(positions).toHaveLength(3);
  expect(new Set(positions.map(({ x }) => x)).size).toBe(1);
  expect(positions.every(({ offset }) => offset <= 0.5)).toBe(true);

  const root = btn("Список категорий");
  const films = btn("Подкатегории раздела Фильмы");
  const series = btn("Подкатегории раздела Сериалы");
  const rotation = (index: number) =>
    arrows
      .nth(index)
      .locator("svg")
      .evaluate((icon) => new DOMMatrix(getComputedStyle(icon).transform).b);
  expect(await rotation(1)).toBeCloseTo(1);
  await films.click();
  await expect.poll(() => rotation(1)).toBeCloseTo(0);
  await root.click();
  await films.waitFor({ state: "hidden" });
  await expect.poll(() => rotation(0)).toBeCloseTo(0);
  await root.click();
  await series.waitFor();
  expect(await films.getAttribute("aria-expanded")).toBe("false");
  expect(await series.getAttribute("aria-expanded")).toBe("true");
  await expect.poll(() => rotation(0)).toBeCloseTo(1);
});
it("filters categories by tag", async () => {
  await go("/categories");
  await pg.locator('input[aria-label="Поиск по каталогу"]').fill("Жанр 4");
  await pg.locator(".category").getByText("Жанр 4").waitFor();
  expect(await pg.locator(".category").count()).toBe(1);
});
it("focuses quick search, validates length and submits", async () => {
  await go();
  await pg.keyboard.press("/");
  await pg.keyboard.type("ab");
  await pg.keyboard.press("Enter");
  await pg.getByRole("alert").waitFor();
  await pg.keyboard.type("c");
  await pg.keyboard.press("Enter");
  await pg.waitForURL("**/search/abc");
});
itInBothModes(
  "uses combobox, select and dropdown in advanced search",
  async () => {
    await go("/search/");
    await pg.locator(".advanced input[placeholder]").fill("linux");
    await pg
      .locator(".advanced button")
      .filter({ hasText: "Все категории" })
      .click();
    await pg.locator('input[placeholder="Найти категорию…"]').fill("Игры");
    await pg.getByRole("option", { name: "Игры" }).click();
    await pg
      .locator(".advanced button")
      .filter({ hasText: "Точная фраза" })
      .click();
    await pg.getByRole("option", { name: "Все слова" }).click();
    await pg.getByRole("button", { name: /^Порядок сортировки, По / }).click();
    await pg.getByRole("menuitemradio", { name: "По возрастанию" }).click();
    await btn("Найти раздачи").click();
    await pg.waitForURL("**/search/0/8/100/1/linux");
  }
);
itInBothModes("opens and clears the calendar", async () => {
  await go("/browse/");
  await click("С даты Любая дата");
  await pg.getByRole("grid").first().waitFor();
  await pg.getByRole("grid").first().getByRole("button").first().click();
  await pg.locator('[aria-label^="С даты"]').first().click();
  await btn("Очистить дату").click();
  await btn("Сбросить").click();
  await btn("Показать раздачи").click();
  await pg.waitForURL("**/browse/0/0/0/0");
});
it("virtualizes the full list and scrolls back up", async () => {
  await go();
  expect(await pg.locator(".entrytitle").count()).toBeLessThan(80);
  await pg.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await pg.locator('.entrytitle[href$="/124"]').waitFor();
  await pg.locator(".site-end").getByRole("button", { name: "Наверх" }).click();
  await pg.locator('.entrytitle[href$="/0"]').waitFor();
});
it("sorts, filters, resets, switches table density and back", async () => {
  await go();
  await btn("Сиды").click();
  await pg.locator('.entrytitle[href$="/124"]').waitFor();
  await btn("Фильтры").click();
  await pg.getByRole("switch").first().click();
  await pg.locator('input[aria-label="Название на странице"]').fill("xyz");
  await btn("Сбросить фильтры").click();
  await click("Обычный вид");
  await pg.locator(".listing:not(.compact)").first().waitFor();
  await click("Компактный вид");
  await pg.locator(".listing").first().waitFor();
});
it("restores table filters after reload and back from a release", async () => {
  await go("/?source=home#list");
  await btn("Фильтры").click();
  const input = pg.locator('input[aria-label="Название на странице"]');
  await input.fill("Пример 1 (");
  await pg.getByRole("switch", { name: "Только с сидами" }).click();
  await pg.locator(".form-grid button").filter({ hasText: "Все типы" }).click();
  await pg.getByRole("option", { name: "Музыка" }).click();
  await btn("Сиды").click();
  const filtered = pg.url();

  expect(Object.fromEntries(new URL(filtered).searchParams)).toEqual({
    source: "home",
    rm_text: "Пример 1 (",
    rm_alive: "1",
    rm_kind: "audio",
    rm_sort: "seeds",
    rm_dir: "desc",
  });
  expect(new URL(filtered).hash).toBe("#list");

  await pg.reload();
  await pg.locator('.entrytitle[href$="/1"]').click();
  await pg.waitForURL("https://rutor.info/torrent/1");
  await pg.goBack();
  await pg.locator('th.seeds[aria-sort="descending"]').waitFor();
  expect(pg.url()).toBe(filtered);
  expect(await input.inputValue()).toBe("Пример 1 (");
  expect(await pg.locator(".entrytitle").count()).toBe(1);
  expect(
    await pg.getByRole("switch", { name: "Только с сидами" }).isChecked()
  ).toBe(true);

  await btn("Сбросить").click();
  expect(pg.url()).toBe("https://rutor.info/?source=home#list");
  await pg.goBack();
  await pg.locator('th.seeds[aria-sort="descending"]').waitFor();
  expect(pg.url()).toBe(filtered);
  await pg.goForward();
  await pg.locator("th.seeds[aria-sort]").waitFor({ state: "detached" });
  expect(await input.inputValue()).toBe("");
});

it("switches the UI engine and keeps a top category selected while scrolling", async () => {
  const previous = pages["/top"];
  pages["/top"] =
    '<div id="index">' +
    [
      "Фильмы",
      "Зарубежные сериалы",
      "Мультфильмы",
      "Документальное кино",
      "Другие категории",
    ]
      .map(
        (label, index) =>
          "<h2>" + label + "</h2><table>" + row(301 + index) + "</table>"
      )
      .join("") +
    "</div>";
  const popup = await ctx.newPage();
  const previewURL = "https://rutor.info/torrent/302";
  await pg.route(previewURL, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: detail.replace(
        "и архитектура",
        "Содержательное описание. ".repeat(80)
      ),
    })
  );
  try {
    await popup.goto(popupURL);
    await popup.getByRole("button", { name: "shadcn/ui", exact: true }).click();
    await pg.bringToFront();
    await go("/top", 420);
    const all = pg.getByRole("tab", { name: "Все", exact: true });
    const series = pg.getByRole("tab", {
      name: "Зарубежные сериалы",
      exact: true,
    });
    const cartoons = pg.getByRole("tab", { name: "Мультфильмы", exact: true });
    expect(await all.getAttribute("aria-selected")).toBe("true");
    await series.click();
    expect(await series.getAttribute("aria-selected")).toBe("true");
    const strip = pg.locator(".top-tabs-scroll");
    expect(
      await strip.evaluate((node) => node.scrollWidth > node.clientWidth)
    ).toBe(true);
    await strip.evaluate((node) => {
      node.scrollLeft = node.scrollWidth;
    });
    expect(await series.getAttribute("aria-selected")).toBe("true");
    await popup
      .getByRole("button", { name: "Animate UI", exact: true })
      .click();
    await pg.bringToFront();
    await pg.locator('#rm-root[data-ui-mode="animate"]').waitFor();
    await expect.poll(() => series.getAttribute("aria-selected")).toBe("true");
    await cartoons.click();
    await expect
      .poll(() => cartoons.getAttribute("aria-selected"))
      .toBe("true");
    await series.click();
    await expect.poll(() => series.getAttribute("aria-selected")).toBe("true");
    const panel = pg.getByRole("tabpanel", { name: "Зарубежные сериалы" });
    await panel.locator(".preview-trigger").first().click();
    const preview = pg.locator(".release-preview");
    const readMore = preview.getByRole("button", { name: "Читать полностью" });
    await readMore.click({ timeout: 8000 });
    await preview
      .getByRole("button", { name: "Свернуть" })
      .click({ timeout: 8000 });
    await readMore.waitFor();
    await pg.keyboard.press("Escape");
    await preview.waitFor({ state: "hidden" });
    await pg.evaluate(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    const surface = pg.locator(
      '[aria-label="Плотность таблицы"] [data-slot="toggle-group-selection"][data-single]'
    );
    const lightPaint = await surface.evaluate(
      (node: HTMLElement) => node.style.backgroundColor
    );
    await pg
      .getByRole("button", { name: /Включить .*тему/ })
      .click({ timeout: 8000 });
    await expect
      .poll(() =>
        surface.evaluate((node: HTMLElement) => node.style.backgroundColor)
      )
      .not.toBe(lightPaint);
    if (process.env.RM_UI_SCREENSHOT)
      await pg.screenshot({ path: process.env.RM_UI_SCREENSHOT });
    await popup.getByRole("button", { name: "shadcn/ui", exact: true }).click();
    await expect.poll(() => series.getAttribute("aria-selected")).toBe("true");
    await fits();
  } finally {
    await pg.unroute(previewURL);
    if (previous === undefined) delete pages["/top"];
    else pages["/top"] = previous;
    await popup.evaluate(() =>
      chrome.storage.local.set({ uiMode: "shadcn", theme: "light" })
    );
    if (process.env.RM_HITS)
      await popup.evaluate(() => window.dispatchEvent(new Event("rm:collect")));
    await popup.close();
  }
}, 45000);

it("groups typing into one history step and resets empty results", async () => {
  await go("/top");
  await btn("Фильтры").click();
  const input = pg.locator('input[aria-label="Название на странице"]');
  await input.pressSequentially("abc");
  await btn("Сбросить фильтры").waitFor();
  expect(pg.url()).toBe("https://rutor.info/top?rm_text=abc");
  await pg.goBack();
  await pg.locator(".entrytitle").first().waitFor();
  expect(pg.url()).toBe("https://rutor.info/top");
  expect(await input.inputValue()).toBe("");
  await pg.goForward();
  await btn("Сбросить фильтры").click();
  expect(pg.url()).toBe("https://rutor.info/top");
});

it("keeps the active type available on a page without this type", async () => {
  await go("/top?rm_kind=book");
  await btn("Сбросить фильтры").waitFor();
  await pg.locator(".form-grid button").filter({ hasText: "Книги" }).click();
  await pg.getByRole("option", { name: "Все типы" }).click();
  await pg.locator(".entrytitle").first().waitFor();
  expect(pg.url()).toBe("https://rutor.info/top");
});

it("restores related table ordering from a shared URL", async () => {
  await go("/torrent/1?rm_sort=bytes&rm_dir=asc#c_42");
  await pg.locator('.related th.bytes[aria-sort="ascending"]').waitFor();
  await pg.locator(".related").getByRole("button", { name: "Размер" }).click();
  expect(pg.url()).toBe(
    "https://rutor.info/torrent/1?rm_sort=bytes&rm_dir=desc#c_42"
  );
});

it("keeps magnet first before the title and places downloads after the rating", async () => {
  pages["/download-actions"] = detail.replace(
    ">Файл</a>",
    '>Файл</a><a href="magnet:?xt=test">Magnet</a><a href="/help">Помощь</a>'
  );
  await go("/download-actions");
  const footer = pg.locator('.facts [data-slot="card-footer"]');
  const actions = pg.locator(".facts-row .download-links");
  const torrent = actions.getByRole("link", {
    name: "Скачать торрент",
    exact: true,
  });
  const magnet = actions.getByRole("link", { name: "Magnet", exact: true });
  expect(await footer.locator("a").count()).toBe(0);
  expect(await actions.locator("a").allTextContents()).toEqual([
    "Скачать торрент",
    "Magnet",
  ]);
  expect(await torrent.getAttribute("href")).toBe(
    "https://rutor.info/download/1"
  );
  expect(await magnet.getAttribute("href")).toBe("magnet:?xt=test");
  const icons = pg.locator(".release-heading .download-links");
  expect(await icons.locator("a svg").count()).toBe(2);
  expect(await icons.innerText()).toBe("");
  expect(
    await icons
      .locator("a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("aria-label")))
  ).toEqual(["Magnet", "Скачать торрент"]);
  for (const [label, target] of [
    ["Скачать торрент", torrent],
    ["Magnet", magnet],
  ] as const) {
    const icon = icons.getByRole("link", { name: label, exact: true });
    expect(await icon.getAttribute("href")).toBe(
      await target.getAttribute("href")
    );
    await icon.hover();
    await pg.getByRole("tooltip").filter({ hasText: label }).waitFor();
  }
  await pg.mouse.move(0, 0);
  await pg
    .locator('[data-slot="tooltip-content"]')
    .first()
    .waitFor({ state: "detached" });
  expect(
    await pg
      .locator(".release > [data-slot=card]")
      .first()
      .locator("a[href*='/download/'],a[href^='magnet:'],[data-slot=separator]")
      .count()
  ).toBe(0);
  for (const width of [1366, 375, 320]) {
    await pg.setViewportSize({ width, height: 820 });
    const [magnetIcon, downloadIcon] = await icons
      .locator("a")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().top)
      );
    expect(downloadIcon).toBe(magnetIcon);
    const title = await pg.locator(".release-heading h1").boundingBox();
    const group = await icons.boundingBox();
    expect(group.x + group.width).toBeLessThan(title.x);
    const rating = await pg
      .locator(".facts-row .summary > div")
      .last()
      .boundingBox();
    const actionBox = await actions.boundingBox();
    if (width === 1366) {
      expect(actionBox.x).toBeGreaterThan(rating.x + rating.width);
      expect(actionBox.y).toBeLessThan(rating.y + rating.height);
    } else expect(actionBox.y).toBeGreaterThan(rating.y + rating.height);
    expect((await torrent.boundingBox()).y).toBe(
      (await magnet.boundingBox()).y
    );
    const buttons = await footer
      .locator("a,button")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().top)
      );
    expect(buttons).toHaveLength(4);
    expect(buttons[0]).toBe(buttons[1]);
    expect(buttons[2]).toBe(buttons[3]);
    expect(new Set(buttons).size).toBe(width === 1366 ? 1 : 2);
    await fits();
  }
});

it("shows a magnet-only download even without files or a bookmark", async () => {
  pages["/magnet-only"] =
    '<div id="download"><a href="magnet:?xt=test">Magnet</a></div><table id="details"><tr><td></td><td>Описание</td></tr><tr><td>Размер</td><td>2 GB</td></tr></table>';
  await go("/magnet-only");
  expect(await pg.locator(".release-heading .download-links a").count()).toBe(
    1
  );
  const facts = pg.locator(".facts");
  await facts.getByRole("link", { name: "Magnet" }).waitFor();
  expect(await facts.locator("a,button").count()).toBe(1);
});

it("keeps all release statistics visible without tooltip triggers", async () => {
  pages["/statistics"] = detail.replace(
    "<tr><td>Размер",
    "<tr><td>Раздают</td><td>0</td></tr><tr><td>Качают</td><td>4</td></tr><tr><td>Размер"
  );
  await go("/statistics");
  const stats = pg.locator(".facts .summary");
  expect(await stats.locator("dt").count()).toBe(4);
  expect(await stats.innerText()).toContain("70 голосов");
  expect(
    await stats.locator('[data-slot="tooltip-trigger"], [title]').count()
  ).toBe(0);
});

it("loads related rows, readable prose, files, retry, cache and bookmark states", async () => {
  await go("/torrent/1");
  expect(await pg.locator(".related .entrytitle").count()).toBe(1);
  await expect
    .poll(() => pg.locator(".rm-message").innerText())
    .toContain("комментария");
  expect(
    await pg
      .locator(".rm-description")
      .evaluate((el) => [
        getComputedStyle(el).fontSize,
        getComputedStyle(el).wordBreak,
      ])
  ).toEqual(["14px", "normal"]);
  expect(await pg.locator(".facts").innerText()).not.toContain("секунд назад");
  await btn("В закладки").click();
  await btn("В закладках").waitFor();
  files = 0;
  mode = "fail";
  await btn("Файлы (1)").click();
  await pg.getByText("Загружаем файлы…").waitFor();
  await btn("Повторить").waitFor();
  mode = "ok";
  await btn("Повторить").click();
  await pg.getByText("Example.txt").waitFor();
  await btn("Файлы (1)").click();
  await btn("Файлы (1)").click();
  await pg.getByText("Example.txt").waitFor();
  expect(files).toBe(2);
});
it("shows an empty file list", async () => {
  mode = "empty";
  await go("/torrent/1");
  await btn("Файлы (1)").click();
  await pg.getByText("Список файлов пуст").waitFor();
});
it("keeps form actions, method and names without sending credentials", async () => {
  await go("/users.php");
  for (const [key, names, action] of [
    ["login", ["nick", "password"], "Зарегистрироваться"],
    ["register", ["nick", "mail", "password"], "Войти"],
    ["login", ["nick", "password"], "Забыли пароль?"],
    ["recover1", ["mail"], "Вернуться ко входу"],
  ] as const) {
    const form = pg.locator('.account form[action$="?' + key + '"]');
    expect(
      await form.evaluate((f) => {
        if (!(f instanceof HTMLFormElement)) throw Error("Missing form");
        return [f.method, ...new FormData(f).keys()];
      })
    ).toEqual(["post", ...names]);
    await form.getByRole("button", { name: action, exact: true }).click();
  }
});
it("persists later marks across pages, updates open tabs and merges a profile backup", async () => {
  await go();
  const row = pg
    .locator(".listing tbody tr")
    .filter({ has: pg.locator('.entrytitle[href$="/1"]') })
    .first();
  const background = () =>
    row.evaluate((node) => getComputedStyle(node).backgroundColor);
  const initial = await background();
  await row.locator("[data-later=false]").click();
  await row.locator("[data-later=true]").waitFor();
  await pg.mouse.move(0, 0);
  await expect.poll(background).not.toBe(initial);
  await click("Обычный вид");
  await pg.locator(".listing:not(.compact) [data-later=true]").waitFor();
  await click("Компактный вид");
  await go("/torrent/1");
  await btn("Убрать из отложенных").click();
  await btn("Скачать позже").click();
  await btn("Убрать из отложенных").waitFor();
  await go("/profile.php");
  const list = pg.locator(".later-list");
  await list.locator('a[href="/torrent/1"]').waitFor();
  const popup = await ctx.newPage();
  popup.setDefaultTimeout(3000);
  try {
    await popup.goto(popupURL);
    const later = popup.getByRole("tab", { name: /Скачать позже/ });
    const settings = popup.getByRole("tab", { name: "Настройки" });
    await later.click();
    await popup
      .locator('.later-list a[href="https://rutor.info/torrent/1"]')
      .waitFor();
    await settings.click();
    const download = popup.waitForEvent("download");
    await popup.getByText("Экспорт", { exact: true }).click();
    const saved = await download;
    expect(saved.suggestedFilename()).toBe("rutor-modern-profile.json");
    const file = await saved.path();
    const backup = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(Object.keys(backup.settings).sort()).toEqual([
      "accent",
      "compact",
      "enabled",
      "sidebar",
      "theme",
      "uiMode",
      "view",
    ]);
    expect(backup.later).toEqual([
      { id: "1", title: expect.any(String), savedAt: expect.any(Number) },
    ]);
    await list.locator("[data-later=true]").click();
    await later.click();
    await popup.getByText("Список пуст").waitFor();
    await settings.click();
    const picker = popup.waitForEvent("filechooser");
    await popup.getByText("Импорт", { exact: true }).click();
    await (
      await picker
    ).setFiles({
      name: "broken.json",
      mimeType: "application/json",
      buffer: Buffer.from("{"),
    });
    await popup.getByText(/Проверьте файл/).waitFor();
    const input = popup.locator('input[type="file"]');
    await input.setInputFiles(file);
    await popup.getByText("Отмена", { exact: true }).click();
    await list.getByText("Список пуст").waitFor();
    await go("/torrent/1");
    await pg.locator(".related [data-later=false]").click();
    await later.click();
    await popup.locator('.later-list a[href$="/4"]').waitFor();
    await settings.click();
    await go("/profile.php", 320);
    await popup.getByText("Тёмная тема").click();
    await pg.locator("html[data-rm=dark]").waitFor();
    await input.setInputFiles(file);
    await popup.getByText("Применить").click();
    await popup.getByText("Профиль импортирован.").waitFor();
    await pg.locator("html[data-rm=light]").waitFor();
    await list.locator('a[href="/torrent/1"]').waitFor();
    await input.setInputFiles(file);
    await popup.getByText("Применить").click();
    await popup.getByText("Профиль импортирован.").waitFor();
    expect(await list.locator("a").count()).toBe(2);
    await fits();
    await list.locator("[data-later=true]").first().click();
    await list.locator("[data-later=true]").first().click();
    await list.getByText("Список пуст").waitFor();
  } finally {
    if (process.env.RM_HITS)
      await popup.evaluate(() => window.dispatchEvent(new Event("rm:collect")));
    await popup.close();
  }
}, 25000);

it("scrolls saved releases within the popup and keeps tabs and footer visible", async () => {
  const popup = await ctx.newPage();
  popup.setDefaultTimeout(4000);
  try {
    await popup.goto(popupURL);
    await popup.getByText("Импорт", { exact: true }).waitFor();
    await popup.evaluate(async () => {
      const items = Array.from({ length: 34 }, (_, index) => ({
        id: String(index + 500),
        title: "Длинное название для проверки прокрутки " + index,
        savedAt: Date.now() + index,
      }));
      await chrome.storage.local.set(
        Object.fromEntries(items.map((item) => ["later:" + item.id, item]))
      );
    });
    await popup.getByRole("tab", { name: /Скачать позже.*34/ }).click();
    const pane = popup.locator(".later-list [data-slot=card-content]");
    const footer = popup.getByText("Открыть Rutor");
    const position = await footer.boundingBox();
    await popup.getByText("Показать ещё").click();
    expect(await pane.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    expect(await pane.locator("a").count()).toBe(34);
    expect(await footer.boundingBox()).toEqual(position);
    expect(
      await popup
        .locator(".popup")
        .evaluate((node) => node.scrollWidth <= node.clientWidth)
    ).toBe(true);
  } finally {
    await popup.evaluate(() =>
      chrome.storage.local.remove(
        Array.from({ length: 34 }, (_, i) => "later:" + (500 + i))
      )
    );
    await popup.close();
  }
});

it("searches BBCode samples and copies markup and smiley codes", async () => {
  await ctx.grantPermissions(["clipboard-write"], {
    origin: "https://rutor.info",
  });
  try {
    await go("/bb.php", 320);
    await btn("Копировать Жирный текст").click();
    await pg
      .getByText("Код скопирован", { exact: true })
      .waitFor({ state: "attached" });
    const search = pg.getByLabel("Поиск по справочнику");
    await search.fill("несуществующий");
    await btn("Сбросить фильтры").click();
    await pg.getByRole("tab", { name: /Смайлики/ }).click();
    await search.fill("yes");
    await btn("Копировать :yes:").click();
    await fits();
    await ctx.clearPermissions();
    await ctx.grantPermissions([], { origin: "https://rutor.info" });
    await go("/bb.php");
    await btn("Копировать Жирный текст").click();
    await pg.getByText(/Не удалось скопировать/).waitFor();
  } finally {
    await ctx.clearPermissions();
  }
});

const editorForm = (id: number) =>
  '<table><form action="/comment/' +
  id +
  '/" method="post" id="form1" onsubmit="return false"><tr><td><input type="hidden" name="token" value="keep"><textarea name="text" id="textarea1" maxlength="100"></textarea></td></tr><tr><td>' +
  Array.from(
    { length: 11 },
    (_, score) =>
      '<input type="radio" name="vote" value="' +
      score +
      '" ' +
      (score ? "" : "checked") +
      ">"
  ).join("") +
  '</td></tr><tr><td><input type="submit" value="Комментировать"></td></tr></form></table>';

it("inserts links, images and smiles without leaving the editor or losing the toolbar", async () => {
  pages["/comment/821"] = editorForm(821).replace(
    'maxlength="100"',
    'maxlength="2000"'
  );
  const smiles = "https://cdnbunny.org/t/smilies/**";
  await pg.route(smiles, (r) =>
    r.fulfill({ path: path.join(ext, "16.png"), contentType: "image/png" })
  );
  try {
    await go("/comment/821", 375);
    const input = pg.locator("#comment-text");
    const code = pg.getByLabel("BB-код комментария");
    const img = "https://rutor.info/images/flag.png";
    const url = "https://rutor.info/search/?a=1&b=2";
    await input.click();
    await pg.keyboard.insertText("Поиск");
    await pg.keyboard.press("Control+a");
    await btn("Ссылка").click();
    const address = pg.getByLabel("Адрес ссылки");
    expect(await pg.getByLabel("Текст ссылки").inputValue()).toBe("Поиск");
    await address.fill("javascript:alert(1)");
    await btn("Вставить").click();
    await pg.getByText(/Укажите полный адрес/).waitFor();
    await pg.getByLabel("Текст ссылки").fill("Ссылка");
    await pg.getByLabel("Текст ссылки").fill("Поиск");
    await address.fill(url);
    await address.press("Enter");
    await input.locator("a").waitFor();
    expect(await input.locator("a").getAttribute("href")).toBe(url);
    expect(await input.textContent()).toBe("Поиск");
    await pg.keyboard.type(" ABC");
    expect(await input.textContent()).toBe("Поиск ABC");
    await btn("Изображение").click();
    await pg.getByLabel("Адрес изображения").fill(img);
    await pg
      .getByRole("dialog", { name: "Изображение" })
      .getByRole("button", { name: "Вставить" })
      .click();
    await input.locator("[data-bb=img] img").waitFor();
    await btn("Смайлики").click();
    await btn("Вставить :yes:").click();
    await input.locator("[data-bb=smile] img").waitFor();
    const source =
      "[url=" + url + "]Поиск[/url] ABC[img]" + img + "[/img]:yes:";
    await btn("BB-код").click();
    expect(await code.inputValue()).toBe(source);
    expect(await btn("Смайлики").isVisible()).toBe(true);
    await code.fill("черновик");
    await code.selectText();
    await btn("Жирный").click();
    expect(await code.inputValue()).toBe("[b]черновик[/b]");
    await code.fill(url);
    await code.selectText();
    await btn("Ссылка").click();
    expect(await address.inputValue()).toBe(url);
    await btn("Вставить").click();
    expect(await code.inputValue()).toBe("[url]" + url + "[/url]");
    await code.fill(source);
    await btn("BB-код").click();
    await input.locator("[data-bb=smile] img").waitFor();
    const newTab = pg.waitForEvent("popup", { timeout: 3000 });
    await input.locator("a").click();
    const linked = await newTab;
    expect(linked.url()).toBe(url);
    await linked.close();
    await btn("Предпросмотр").click();
    const preview = pg.getByRole("region", {
      name: "Предпросмотр комментария",
    });
    expect(await preview.locator("a").getAttribute("href")).toBe(url);
    expect(await preview.locator("img").count()).toBe(2);
    await btn("Изменить").click();
    await btn("Изображение").click();
    await pg
      .getByRole("dialog")
      .getByRole("button", { name: "Отмена" })
      .click();
    await btn("BB-код").click();
    expect(await code.inputValue()).toBe(source);
    await fits();
  } finally {
    await pg.unroute(smiles);
  }
}, 20000);

it("edits BBCode with Lexical and sends only the validated text and chosen vote through the site form", async () => {
  pages["/torrent/78"] =
    detail + '<div id="cem"><a href="/comment/78">Написать</a></div>';
  pages["/comment/78"] = editorForm(78);
  await go("/torrent/78", 375);
  await btn("Написать комментарий").click();
  const input = pg.locator("#comment-text");
  await input.waitFor();
  expect(await input.getAttribute("data-lexical-editor")).toBe("true");
  const editor = await input.boundingBox();
  const thread = await pg.locator(".discussion .messages").boundingBox();
  expect(editor.y + editor.height).toBeLessThan(thread.y);
  expect(pg.url()).toContain("/torrent/78");
  expect(await btn("Отправить").isDisabled()).toBe(true);
  await input.click();
  await pg.keyboard.insertText("Текст");
  await pg.keyboard.press("Control+a");
  await btn("Жирный").click();
  await input.locator("[data-bb=b]").waitFor();
  expect(await input.innerText()).toBe("Текст");
  await btn("Жирный").click();
  await input.locator("[data-bb=b]").waitFor({ state: "detached" });
  await btn("Жирный").click();
  await input.locator("[data-bb=b]").waitFor();
  await btn("Цвет текста").click();
  await pg.getByText("Синий", { exact: true }).click();
  await btn("BB-код").click();
  const code = pg.getByLabel("BB-код комментария");
  await expect
    .poll(() => code.inputValue())
    .toBe("[b][color=blue]Текст[/color][/b]");
  await code.fill("[i]Проверка[/i]");
  await btn("BB-код").click();
  await input.locator("[data-bb=i]").waitFor();
  await input.focus();
  await pg.keyboard.press("Control+a");
  await pg.keyboard.insertText("аб");
  await pg.keyboard.press("ArrowLeft");
  const guide = "https://rutor.info/bb.php";
  await pg.route(guide, (r) => r.fulfill({ status: 503 }));
  await btn("Смайлики").click();
  await btn("Загрузить смайлики снова").waitFor();
  await pg.unroute(guide);
  await btn("Загрузить смайлики снова").click();
  const search = pg.getByLabel("Найти смайлик");
  await search.fill("unknown");
  await pg.getByText("Нет совпадений").waitFor();
  await search.fill("yes");
  await btn("Вставить :yes:").click();
  await expect.poll(() => input.innerText()).toBe("а:yes:б");
  await input.click();
  await pg.keyboard.press("Control+a");
  await pg.keyboard.insertText("Спасибо!");
  await btn("8").click();
  await btn("Без оценки").click();
  await btn("10").click();
  expect(await btn("10").getAttribute("aria-pressed")).toBe("true");
  await fits();
  const filter = "https://rutor.info/filter.php";
  const checked: string[] = [];
  await pg.route(filter, (route) => {
    checked.push(new URLSearchParams(route.request().postData()).get("ajax"));
    return route.fulfill({
      body: checked.length === 1 ? "0" : "1",
      contentType: "text/plain",
    });
  });
  try {
    await btn("Отправить").click();
    await pg.getByText(/Rutor отклонил текст/).waitFor();
    expect(await input.innerText()).toBe("Спасибо!");
    const submitted = pg.waitForRequest(
      (request) =>
        request.url().endsWith("/comment/78/") && request.method() === "POST"
    );
    await btn("Отправить").click();
    const request = await submitted;
    expect(checked).toEqual(["[i]Спасибо![/i]", "[i]Спасибо![/i]"]);
    expect(Object.fromEntries(new URLSearchParams(request.postData()))).toEqual(
      { text: "[i]Спасибо![/i]", vote: "10", token: "keep" }
    );
    await pg.waitForURL("https://rutor.info/comment/78/");
  } finally {
    await pg.unroute(filter);
  }
}, 20000);

it("preserves the direct editor on a narrow phone and recovers from filter failures", async () => {
  pages["/comment/79"] = editorForm(79).replace(
    "</textarea>",
    "Черновик</textarea>"
  );
  await go("/comment/79", 320);
  await btn("Список").click();
  const input = pg.locator("#comment-text");
  await input.locator("[data-bb=ul]").waitFor({ state: "attached" });
  await input.click();
  await pg.keyboard.press("Control+a");
  await pg.keyboard.insertText("я".repeat(101));
  await pg.getByText(/Сократите комментарий/).waitFor();
  await pg.keyboard.press("Control+a");
  await pg.keyboard.insertText("Тест");
  await fits();
  const filter = "https://rutor.info/filter.php";
  await pg.route(filter, (r) => r.fulfill({ status: 503 }));
  try {
    await btn("Отправить").click();
    await pg.getByText(/Не удалось проверить/).waitFor();
    expect(await input.innerText()).toBe("Тест");
  } finally {
    await pg.unroute(filter);
  }
});

it("offers retry and login without linking to a separate comment editor", async () => {
  pages["/torrent/80"] =
    detail + '<div id="cem"><a href="/comment/80">Написать</a></div>';
  const url = "https://rutor.info/comment/80";
  await pg.route(url, (r) => r.fulfill({ status: 503 }));
  await go("/torrent/80");
  await btn("Написать комментарий").click();
  await btn("Повторить загрузку формы").waitFor();
  await pg.unroute(url);
  pages["/comment/80"] = login;
  await btn("Повторить загрузку формы").click();
  await pg.getByText("Войти, чтобы комментировать").waitFor();
  pages["/comment/80"] = editorForm(80).replace(
    "</form>",
    '<tr><td><input name="captcha"></td></tr></form>'
  );
  await go("/torrent/80");
  await btn("Написать комментарий").click();
  await pg
    .getByText("Для этой раздачи форма комментария недоступна.")
    .waitFor();
  expect(await pg.locator('.discussion a[href*="/comment/"]').count()).toBe(0);
});

it("keeps the login fallback on the upload page", async () => {
  pages["/upload.php"] = login;
  await go("/upload.php");
  await pg.locator(".account").waitFor();
  expect(await pg.locator(".upload-page").count()).toBe(0);
});

it("renders upload rules, switches templates and preserves file, BBCode and form ownership", async () => {
  pages["/upload.php"] = `<section><h2>&lt;&lt;&lt; Правила</h2><div>
  <p>На трекере действует система премодерации. <a href="/torrent/140886/">Как оформить раздачу</a></p>
  <h3>Общие рекомендации</h3><div><ul><li>Проверьте название через поиск.</li></ul></div>
  <h3>Запрещено к раздаче</h3><ul><li>Повторные раздачи</li></ul></div></section>
  <div><div>Шаблон: <select id="u-type"><option value="">Выберите</option>
  <option value="video">Видео</option><option value="music">Музыка</option>
  <option value="soft">Софт</option><option value="game">Игра</option>
  <option value="audio">Аудиокнига</option><option value="book">Электронная книга</option>
  <option value="mag">Журнал</option><option value="any">Универсальный</option>
  </select><label><input id="rememberIt" type="checkbox">Запомнить!</label></div>
  <h2>Привет Демо!</h2><div id="template"></div></div>`;
  await go("/upload.php");
  await pg.getByRole("heading", { name: "Новая раздача" }).waitFor();
  expect(await pg.getByText("Привет Демо!").isVisible()).toBe(false);
  await btn("Правила трекера").click();
  await pg.getByRole("link", { name: "Как оформить раздачу" }).waitFor();
  await btn("Общие рекомендации").click();
  await pg.getByText("Проверьте название через поиск.").waitFor();
  await btn("Запрещено к раздаче").click();
  await pg.getByText("Повторные раздачи").waitFor();
  await pg.getByRole("switch", { name: "Запомнить выбор" }).click();
  expect(await pg.locator("#rememberIt").isChecked()).toBe(true);
  await pg.evaluate(
    (html) => {
      const target = document.getElementById("template");
      const selector = document.getElementById("u-type") as HTMLSelectElement;
      selector.onchange = () => {
        target.innerHTML =
          selector.value === "video"
            ? "<table><tr><th>Постер</th><td><input id='poster'></td></tr></table>"
            : html;
        const form = target.querySelector("form");
        if (!form) return;
        for (const link of form.querySelectorAll("a")) {
          link.onclick = () => {
            form.querySelector("textarea").value = link.textContent;
            form.querySelector<HTMLElement>("#undo").style.display =
              link.id === "undo" ? "none" : "inline";
          };
        }
        form.onsubmit = (e) => {
          e.preventDefault();
          const data = new FormData(form);
          target.dataset.result = JSON.stringify([
            data.get("token"),
            (data.get("file") as File).name,
            data.get("name"),
            data.get("descr"),
            data.get("category"),
            data.get("owner"),
          ]);
        };
        form.querySelector<HTMLInputElement>("[value=B]").onclick = () => {
          form.querySelector("textarea").value += "[b][/b]";
        };
        form.querySelector<HTMLInputElement>("[value=Просмотр]").onclick =
          () => {
            target.dataset.preview = "yes";
          };
      };
    },
    `<form id="upload" method="post" enctype="multipart/form-data">
  <div>Вставить новую <b>пустую</b> заготовку <a id="undo" style="display:none">отменить вставку заготовки</a><br><span><a>Для Видео</a> <a>Для Музыки</a> <a>Для Игр</a> <a>Для Аудиокниг</a> <a>Для Софта</a> <a>Для Журналов</a>.</span></div>
  <input type="hidden" name="token" value="keep">
  <table><tr><th>Файл</th><td><input id="file" type="file" name="file" required></td></tr>
  <tr><th>Название</th><td><input name="name" id="name" placeholder="Русское / Оригинальное (год)"></td></tr>
  <tr><th>Описание</th><td><input type="button" value="B"><button type="button">I</button><textarea id="descr" name="descr"></textarea></td></tr>
  <tr><th>Категория</th><td><select id="category_id" name="category"><option value="0">Любая категория</option><option value="1">Наши фильмы</option></select></td></tr>
  <tr><th>Анонимность</th><td><label><input id="show_owner" type="checkbox" name="owner" checked>Показывать ваш ник в деталях раздачи</label></td></tr>
  <tr><td colspan="2"><input type="button" value="Просмотр"><input type="submit" value=":: Залить! ::"></td></tr>
  <tr><td colspan="2"><input type="hidden" name="flag"><b>Если Вы копируете описание с другого сайта используйте опцию <a>ФОРМАТИРОВАТЬ</a>!</b><br>Если скриншоты "слиплись" вставьте между ними <a>ПРОБЕЛЫ</a>.</td></tr>
  </table></form>`
  );
  const picker = pg.locator(".upload-templates");
  await picker.getByText("Видео", { exact: true }).click();
  await pg.getByRole("textbox", { name: "Постер" }).waitFor();
  await picker.getByText("Универсальный").click();
  const file = pg.waitForEvent("filechooser");
  await btn("Выбрать файл").click();
  await (
    await file
  ).setFiles({
    name: "demo.torrent",
    mimeType: "application/x-bittorrent",
    buffer: Buffer.from("test"),
  });
  await pg.getByText("demo.torrent", { exact: true }).waitFor();
  await pg.getByRole("textbox", { name: "Название" }).fill("Название");
  expect(await pg.getByText(/Если Вы копируете описание/).isVisible()).toBe(
    false
  );
  expect(await pg.getByText(/Вставить новую/).isVisible()).toBe(false);
  expect(await btn("Отменить вставку").count()).toBe(0);
  await pg
    .locator("[data-upload-control=textarea]")
    .getByRole("button", { name: "Видео", exact: true })
    .click();
  expect(await pg.locator("#descr").inputValue()).toBe("Для Видео");
  await btn("Отменить вставку").click();
  await btn("Форматировать").click();
  expect(await pg.locator("#descr").inputValue()).toBe("ФОРМАТИРОВАТЬ");
  await btn("Добавить пробелы").click();
  expect(await pg.locator("#descr").inputValue()).toBe("ПРОБЕЛЫ");
  await pg.locator("#descr").fill("");
  await btn("B").click();
  await pg.getByRole("combobox", { name: "Категория", exact: true }).click();
  await pg.getByRole("option", { name: "Наши фильмы" }).click();
  await pg.getByRole("switch", { name: "Показывать ник" }).click();
  await btn("Предпросмотр").click();
  expect(await pg.locator("#template").getAttribute("data-preview")).toBe(
    "yes"
  );
  await btn("Залить раздачу").click();
  expect(await pg.locator("#template").getAttribute("data-result")).toBe(
    JSON.stringify(["keep", "demo.torrent", "Название", "[b][/b]", "1", null])
  );
  await pg.setViewportSize({ width: 320, height: 820 });
  await expect
    .poll(() =>
      pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    )
    .toBe(true);
  await picker.getByText("Универсальный").click();
  expect(await pg.locator("#name").inputValue()).toBe("Название");
  const popup = await ctx.newPage();
  try {
    await popup.goto(popupURL);
    await popup.evaluate(() => chrome.storage.local.set({ enabled: false }));
    await pg.locator("#rm-root").waitFor({ state: "detached" });
    expect(await pg.locator("[data-upload-control]").count()).toBe(0);
    expect(await pg.locator("#upload #name").inputValue()).toBe("Название");
    expect(await pg.locator("#content ul").count()).toBe(2);
  } finally {
    await popup.evaluate(() => chrome.storage.local.set({ enabled: true }));
    await popup.close();
    await pg.locator("#rm-main").waitFor();
  }
}, 25000);

it("updates the upload preview, hides sample fields and preserves the original and the draft", async () => {
  pages["/upload.php"] =
    `<div><select id="u-type"><option value="any">Универсальный</option></select></div><div id="preview"><div><h2>&lt;&lt;&lt; Предпросмотр</h2></div>
<div><h3>Укажите принятое в России название / Оригинальное название (для иностранных....</h3>
[img]bb-код или прямая ссылка, не шире 600px![/img]<br><br><u>Информация о фильме</u><br>
<b>Название:</b> Укажите принятое в России название<br><b>Год выхода:</b> Год выпуска (или годы, через тире)<br><br>
<b>О фильме:</b><br>Описание фильма<br><b>Официальный сайт</b><br><u>Файл</u><br><b>Кодек:</b> Кодек видео (например h.264)<br><div class="hidewrap">Скриншоты ＋</div></div></div><form><table><tr><th>Описание</th><td><textarea name="descr" id="descr">Черновик</textarea></td></tr></table></form>`;
  await go("/upload.php");
  const card = pg.getByRole("region", { name: "Предпросмотр раздачи" });
  await card.getByText("Заполните данные раздачи").waitFor();
  expect(await pg.locator("#preview").isVisible()).toBe(false);
  await btn("Как на Rutor").click();
  await pg.locator("#preview").waitFor();
  await btn("Компактный вид").click();
  await pg.locator("#preview").evaluate((preview) => {
    preview.innerHTML = "<h2>Предпросмотр</h2><h3>[нет названия]</h3>";
  });
  await card.getByText("Заполните данные раздачи").waitFor();
  expect(await card.innerText()).not.toContain("[нет названия]");
  await pg.locator("#preview").evaluate((preview, html) => {
    preview.innerHTML = html;
  }, `<h2>&lt;&lt;&lt; Предпросмотр</h2><h3>Огненный лис (2024) WEB-DL 1080p</h3><img src="/images/cover.jpg"><br><u>Информация о фильме</u><br><b>Название:</b> Огненный лис<br><b>Год выхода:</b> 2024<br><b>Жанр:</b> Документальный<br><b>Режиссер:</b> Укажите режисера<br><b>Страна:</b> Россия<br><br><b>О фильме:</b><br>История лисёнка на Камчатке.<br><a href="/torrent/140886/">Официальный сайт</a><br><u>Файл</u><br><b>Кодек:</b> H.264<br><b>Качество:</b> WEB-DL 1080p<br><textarea class="hidearea">[img]secret[/img]</textarea>`);
  await card.getByText("H.264").waitFor();
  expect(await card.innerText()).not.toMatch(/Укажите|secret|\[img\]/);
  expect(await card.getByRole("link").getAttribute("href")).toBe(
    "https://rutor.info/torrent/140886/"
  );
  expect(await card.locator("section").count()).toBe(3);
  await pg.setViewportSize({ width: 320, height: 820 });
  await expect
    .poll(() =>
      pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    )
    .toBe(true);
  await pg.locator("#preview").evaluate((node) => {
    node.innerHTML = "<h2>Предпросмотр</h2><p>Только текст</p>";
  });
  await card.getByText("Только текст").waitFor();
  expect(await card.innerText()).not.toContain("подсказки");
  expect(await pg.locator("#descr").inputValue()).toBe("Черновик");
  await pg.locator("#preview").evaluate((node) => {
    node.innerHTML =
      '<h2>Предпросмотр</h2><p role="alert">Ошибка заполнения</p>';
  });
  await pg.getByText("Ошибка заполнения").waitFor();
  await card.waitFor({ state: "detached" });
});

it("supports theme, popup settings and popup disable/restore", async () => {
  await go("/");
  await click("Включить тёмную тему");
  await pg.locator("html[data-rm=dark]").waitFor();
  expect(await pg.getByText("Настройки", { exact: true }).count()).toBe(0);
  const popup = await ctx.newPage();
  popup.setDefaultTimeout(2400);
  try {
    await popup.goto(popupURL);
    await popup.getByText("Тёмная тема").click();
    await popup.getByText("Компактные строки").click();
    const toggle = popup.getByRole("switch").first();
    await toggle.click();
    await pg.locator("#rm-root").waitFor({ state: "detached" });
    expect(await pg.locator("#all #ws #index tr").count()).toBe(125);
    await toggle.click();
    await pg.locator("#rm-main").waitFor();
  } finally {
    await popup.close();
  }
});
it("opens mobile sidebar and navigates to films", async () => {
  await go("/", 375);
  await click("Переключить меню");
  await expectBackdrop();
  await pg.getByRole("link", { name: "Фильмы", exact: true }).click();
  await pg.waitForURL("**/kino");
});
it.each(Object.keys(pages))(
  "avoids overflow at 320px with reduced motion on %s",
  async (url) => {
    await pg.emulateMedia({ reducedMotion: "reduce" });
    await go(url, 320);
    await fits();
  }
);

it("loads long threads in batches, expands on find and follows direct links", async () => {
  await go("/thread");
  expect(await pg.locator(".message").count()).toBeLessThan(140);
  await pg.keyboard.press("Control+f");
  await pg.locator("[data-comment=c_139]").waitFor({ state: "attached" });
  // The target already exists after Ctrl+F. Wait for the hash handler to scroll to it.
  await pg.evaluate(() => {
    location.hash = "c_110";
  });
  const target = pg.locator("[data-comment=c_110]");
  await expect
    .poll(
      () =>
        target.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          return rect.top < innerHeight && rect.bottom > 0;
        }),
      { timeout: 3000 }
    )
    .toBe(true);
  await pg.evaluate(() => {
    location.hash = "c_2";
  });
  await expect.poll(() => pg.evaluate(() => scrollY)).toBeLessThan(800);
});
it("keeps the footer below short content and navigates to help", async () => {
  await go("/users.php");
  const footer = pg.locator("footer.site-end");
  expect(
    await footer.evaluate((el) => el.getBoundingClientRect().bottom)
  ).toBeGreaterThan(790);
  await footer.getByText("Помощь").click();
  await pg.waitForURL("**/torrent/145012");
});
it("scopes network rules to Rutor and excludes site libraries", () => {
  const rules: chrome.declarativeNetRequest.Rule[] = JSON.parse(
    fs.readFileSync(path.join(ext, "rules.json"), "utf8")
  );
  expect(
    rules.every(
      (r) =>
        r.condition.initiatorDomains.join() === "rutor.info,rutor.is" &&
        r.action.type === "block"
    )
  ).toBe(true);
  expect(
    rules.find((r) => r.condition.resourceTypes.includes("script")).condition
      .excludedRequestDomains
  ).toContain("cdnbunny.org");
});

it("opens legacy target links in this tab and suppresses window.open", async () => {
  pages["/popup-test"] =
    '<a href="/kino" target="_blank" id="new" onmousedown="window.open(&quot;/other&quot;)" onclick="window.open(&quot;/other&quot;);return false">Переход</a>';
  await go("/popup-test");
  const popups: Page[] = [];
  const onPage = (p: Page) => popups.push(p);
  ctx.on("page", onPage);
  try {
    await pg.locator("#new").click();
    await pg.waitForURL("**/kino");
    expect(popups).toHaveLength(0);
  } finally {
    ctx.off("page", onPage);
  }
});
it("shows full dates via shadcn tooltip and keeps the visible date short", async () => {
  await go("/");
  const date = pg.locator(".listing time").first();
  expect(await date.innerText()).toBe("12 дек 2025");
  await date.hover();
  await pg
    .getByRole("tooltip")
    .filter({ hasText: "12 декабря 2025" })
    .waitFor();
});
itInBothModes(
  "opens an accessible accordion, renders readable fields and preserves safe links",
  async () => {
    pages["/accordion"] = detail.replace(
      "и архитектура",
      '<div class="hidewrap"><div class="hidehead">MediaInfo:</div><div class="hidebody"></div><textarea class="hidearea">General<br />Format : MP4<br />ID : ' +
        "1234567890".repeat(12) +
        '</textarea></div><div class="hidewrap"><div class="hidehead">Ссылки</div><div class="hidebody"></div><textarea class="hidearea"><a href="/kino" target="_blank">Кино</a><script>window.open("/other")</script></textarea></div>'
    );
    await ctx.grantPermissions([], { origin: "https://rutor.info" });
    await go("/accordion", 375);
    await btn("MediaInfo").focus();
    await pg.keyboard.press("Enter");
    await pg.locator(".media-report").getByText("MP4").waitFor();
    expect(await btn("MediaInfo").getAttribute("aria-expanded")).toBe("true");
    await fits();
    await btn("Копировать отчёт").click();
    await pg.getByText("Выделите текст вручную").waitFor();
    await ctx.clearPermissions();
    await btn("MediaInfo").click();
    await btn("Ссылки").click();
    await pg.locator(".spoiler-prose a").click();
    await pg.waitForURL("**/kino");
    expect(ctx.pages()).toHaveLength(1);
  }
);
itInBothModes("keeps the release menu labels on a single line", async () => {
  pages["/menu-test"] = detail.replace(
    ">Файл</a>",
    '>Файл</a><a href="/help">Как тут качать?</a><a href="#" onclick="addEngine()">Добавить rutor.info в поисковую строку</a>'
  );
  await go("/menu-test", 375);
  await click("Ещё действия");
  await pg.getByRole("menuitem").first().waitFor();
  expect(
    await pg.getByRole("menuitem").evaluateAll((items) =>
      items.map((item) => {
        const r = document.createRange();
        r.selectNodeContents(item);
        return r.getClientRects().length;
      })
    )
  ).toEqual([1, 1]);
  await pg.getByRole("menuitem", { name: "Поиск из адресной строки" }).click();
  await pg.getByText("https://rutor.info/search/%s").waitFor();
  await btn("Закрыть").click();
});
const screens = Array.from(
  { length: 5 },
  (_, i) =>
    '<a href="/images/' +
    (i === 2 ? "missing" : i) +
    '.jpg" target="_blank"><img src="/images/thumb-' +
    i +
    '.jpg"></a>'
).join("");
pages["/gallery"] = detail.replace(
  "<b>Кинематограф</b>",
  '<img src="/images/poster.jpg" style="float:right"><div class="hidewrap"><div class="hidehead">Скриншоты</div><div class="hidebody"></div><textarea class="hidearea">' +
    screens +
    "</textarea></div>"
);
it("aligns the header separator with search", async () => {
  await go();
  const center = async (sel: string) =>
    pg.locator(sel).evaluate((el) => {
      const box = el.getBoundingClientRect();
      return box.top + box.height / 2;
    });
  expect(
    Math.abs(
      (await center('.page-bar > [data-slot="separator"]')) -
        (await center(".quick-search"))
    )
  ).toBeLessThan(1);
});
it("aligns a sticky poster with the top edge of long descriptions", async () => {
  pages["/long-description"] = pages["/gallery"]
    .replace("и архитектура", "Описание<br>".repeat(100))
    .replace(/8\.9 из 10[^<]+/, "Никто ещё не поставил оценку");
  await go("/long-description");
  await pg.locator(".poster-ready").waitFor();
  const poster = await pg.locator(".poster").boundingBox();
  const body = await pg.locator(".release-body").boundingBox();
  expect(body.height).toBeGreaterThan(poster.height + 100);
  expect(poster.y).toBe(body.y);
  await pg.locator(".summary").getByText("Нет оценок").waitFor();
});

it("reserves the poster size during loading and opens full screen", async () => {
  await go("/gallery");
  const placeholder = pg.locator(".poster-placeholder");
  await placeholder.waitFor();
  const start = await pg.locator(".poster").boundingBox();
  const card = await pg
    .locator(".release > [data-slot=card]")
    .first()
    .boundingBox();
  expect(start.y - card.y).toBeGreaterThan(0);
  expect(start.y - card.y).toBeCloseTo(start.x - card.x, 1);
  await pg.locator(".poster-ready").waitFor();
  expect(
    await pg.locator(".poster-ready img").getAttribute("fetchpriority")
  ).toBe("high");
  expect(await pg.locator(".poster").boundingBox()).toEqual(start);
  await click("Открыть постер");
  const gallery = pg.locator(".gallery");
  await gallery.waitFor();
  expect(await gallery.boundingBox()).toEqual({
    x: 0,
    y: 0,
    width: 1366,
    height: 820,
  });
  expect(await pg.locator(".gallery a.original").getAttribute("href")).toBe(
    "https://rutor.info/images/poster.jpg"
  );
  await click("Закрыть галерею");
  await gallery.waitFor({ state: "detached" });
});
it.each([375, 1366])(
  "starts on the selected screenshot, advances, shows a preview on error and closes at %i px",
  async (width) => {
    await go("/gallery", width);
    await btn("Скриншоты").click();
    await click("Открыть скриншот 2");
    await pg.locator(".thumbs").waitFor();
    expect(await pg.locator(".gallery").boundingBox()).toEqual({
      x: 0,
      y: 0,
      width,
      height: 820,
    });
    expect(await pg.locator(".thumbs button").count()).toBe(5);
    expect(await pg.locator('.picture img[fetchpriority="high"]').count()).toBe(
      1
    );
    expect(
      await pg.locator('.picture img[fetchpriority="low"]').count()
    ).toBeGreaterThan(0);
    await pg.locator(".gallery-bar").getByText("2 из 5").waitFor();
    await pg.keyboard.press("Home");
    await pg.locator(".gallery-bar").getByText("1 из 5").waitFor();
    await pg.keyboard.press("End");
    await pg.locator(".gallery-bar").getByText("5 из 5").waitFor();
    await pg.keyboard.press("ArrowLeft");
    await pg.locator(".gallery-bar").getByText("4 из 5").waitFor();
    await click("Перейти к изображению 2");
    await pg.locator(".gallery-bar").getByText("2 из 5").waitFor();
    await pg.keyboard.press("ArrowRight");
    await pg.locator(".gallery-bar").getByText("3 из 5").waitFor();
    await pg.getByText("Доступно только превью").waitFor();
    await click("Перейти к изображению 5");
    await pg.locator(".gallery-bar").getByText("5 из 5").waitFor();
    await click("Предыдущее изображение");
    await pg.locator(".gallery-bar").getByText("4 из 5").waitFor();
    await pg.keyboard.press("Escape");
    await pg.locator(".gallery").waitFor({ state: "detached" });
    expect(ctx.pages()).toHaveLength(1);
    await fits();
  }
);
it("shows all 17 category links and vertically centers the sidebar logo", async () => {
  await go();
  const sidebar = pg.locator('[data-slot="sidebar-content"]');
  expect(await sidebar.getByText("Ещё", { exact: true }).count()).toBe(0);
  for (const [, slug] of categories)
    expect(
      await sidebar
        .locator('a[href="/' + slug + '"]')
        .first()
        .isVisible()
    ).toBe(true);
  const centers = await pg
    .locator('[data-slot="sidebar-header"] img,.brand-label,.page-bar')
    .evaluateAll((nodes) =>
      nodes.map((el) => {
        const box = el.getBoundingClientRect();
        return box.top + box.height / 2;
      })
    );
  expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1);
});
it("keeps plain category names and preview buttons when the virtual table scrolls", async () => {
  await go();
  await click("Обычный вид");
  try {
    for (const width of [1366, 920, 375]) {
      await pg.setViewportSize({ width, height: 820 });
      await pg.evaluate(() => window.scrollTo(0, innerHeight * 2));
      await pg.locator(".listing:not(.compact)").first().waitFor();
      await pg.locator(".preview-trigger").first().waitFor();
      expect(
        await pg.locator(".identity .meta > span:first-child svg").count()
      ).toBe(0);
      await fits();
    }
  } finally {
    await pg.evaluate(() => window.scrollTo(0, 0));
    await click("Компактный вид");
  }
});
it("dims 85%, removes the gutter, animates in and down, and limits poster height", async () => {
  await pg.emulateMedia({ reducedMotion: "no-preference" });
  await go("/gallery");
  const header = pg.locator(".page-bar");
  const before = await header.boundingBox();
  await click("Открыть постер");
  const gallery = pg.locator(".gallery");
  await gallery.waitFor();
  const backdrop = pg.locator(".gallery-backdrop");
  await expectBackdrop();
  expect(
    await backdrop.evaluate(
      (el) => el.getBoundingClientRect().right === innerWidth
    )
  ).toBe(true);
  expect(
    await gallery.evaluate((el) => getComputedStyle(el).animationName)
  ).toBe("gallery-fade-in");
  expect(
    await pg
      .locator(".picture img")
      .first()
      .evaluate((img) => img.getBoundingClientRect().height / innerHeight)
  ).toBeCloseTo(0.8);
  await pg.keyboard.press("Escape");
  expect(
    await gallery.evaluate((el) => getComputedStyle(el).animationName)
  ).toBe("gallery-fade-down");
  await gallery.waitFor({ state: "detached" });
  expect(await header.boundingBox()).toEqual(before);
  expect(await pg.locator("html[data-rm-overlay]").count()).toBe(0);
});
it("uses smooth scroll for both top buttons and honors reduced motion", async () => {
  for (const reduced of [false, true]) {
    await pg.emulateMedia({
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    await go("/");
    for (const footer of [false, true]) {
      await pg.evaluate(
        (end) => window.scrollTo(0, end ? document.body.scrollHeight : 1000),
        footer
      );
      const top = footer
        ? pg.locator(".site-end").getByRole("button", { name: "Наверх" })
        : pg.locator(".back-top");
      await top.waitFor();
      await top.click();
      const pos = await pg.evaluate(() => scrollY);
      expect(reduced ? pos === 0 : pos > 0).toBe(true);
      await pg.waitForFunction(() => scrollY === 0);
    }
  }
}, 12000);
it("toggles tracker news independently of the gallery on listings and release pages", async () => {
  const torrent = "/torrent/993199/ognennyj-lis-2024-web-dl-1080p";
  pages[torrent] = newsTable + pages["/gallery"];
  for (const [route, width] of [
    ["/news", 1366],
    ["/news", 375],
    [torrent, 1366],
    [torrent, 375],
  ] as const) {
    await go(route, width);
    const toggle = btn("Новости трекера");
    await toggle.click();
    const news = pg.locator("#tracker-news");
    await news.waitFor();
    expect(await toggle.getAttribute("aria-expanded")).toBe("true");
    if (route === torrent) {
      // The old header read an undeclared modal variable on this click.
      await toggle.click();
      await news.waitFor({ state: "detached" });
      expect(await toggle.getAttribute("aria-expanded")).toBe("false");
      await click("Открыть постер");
      await pg.locator(".gallery").waitFor();
      await pg.keyboard.press("Escape");
      await pg.locator(".gallery").waitFor({ state: "detached" });
      await toggle.click();
      await news.waitFor();
      expect(await pg.locator(".gallery").count()).toBe(0);
    }
    expect(await news.locator("time").innerText()).toBe("22 апр");
    expect((await news.boundingBox()).height).toBeLessThan(
      width === 375 ? 150 : 98
    );
    await fits();
    await click("Закрыть новости");
    await news.waitFor({ state: "detached" });
    expect(await toggle.evaluate((el) => el.matches(":focus"))).toBe(true);
    await toggle.click();
    await news.getByRole("link").click();
    await pg.waitForURL("**/torrent/1");
    expect(ctx.pages()).toHaveLength(1);
  }
});

it("opens only gallery originals in a separate tab and preserves the active slide", async () => {
  await go("/gallery");
  await btn("Скриншоты").click();
  await click("Открыть скриншот 2");
  const [original] = await Promise.all([
    ctx.waitForEvent("page", { timeout: 3000 }),
    click("Открыть оригинал"),
  ]);
  try {
    await original.waitForURL("**/images/1.jpg");
    expect(await original.evaluate(() => window.opener === null)).toBe(true);
    expect(pg.url()).toBe("https://rutor.info/gallery");
    await pg.locator(".gallery-bar").getByText("2 из 5").waitFor();
  } finally {
    await original.close();
  }
});
it("supports type, order and reset in local filters and native find", async () => {
  await go();
  await click("Переключить меню");
  await click("Переключить меню");
  await pg.locator(".skip").focus();
  await pg.keyboard.press("Enter");
  await btn("Фильтры").click();
  for (const [label, option] of [
    ["Все типы", "Музыка"],
    ["Как на сайте", "Название"],
  ]) {
    await pg
      .locator(".form-grid button")
      .filter({ hasText: label })
      .first()
      .click();
    await pg.getByRole("option", { name: option, exact: true }).click();
  }
  await pg.getByRole("button", { name: /^Порядок сортировки, По / }).click();
  await pg.getByRole("menuitemradio", { name: "По убыванию" }).click();
  await btn("Сбросить").click();
  await pg.keyboard.press("Control+f");
  await pg.locator('.entrytitle[href$="/124"]').waitFor();
  expect(await pg.locator(".entrytitle").count()).toBe(125);
});
it("filters authors and resets empty catalog search", async () => {
  pages["/categories"] =
    catalog + '<h2>Авторы</h2><h3><a href="/browse/0/0/123">Лектор</a></h3>';
  await go("/categories");
  await pg.getByRole("tab", { name: "Авторы" }).click();
  await pg.locator(".taglinks").getByText("Лектор").waitFor();
  const search = pg.locator('input[aria-label="Поиск по каталогу"]');
  await search.fill("xyz");
  await click("Очистить Поиск по каталогу");
  await search.fill("abc");
  await btn("Сбросить фильтры").click();
  expect(await search.inputValue()).toBe("");
});
it("shows the guide and contact page", async () => {
  pages["/torrent/145012"] = detail.replace(
    "и архитектура",
    [1, 2, 3]
      .map(
        (i) =>
          '<img src="/images/information.gif"><b>Раздел ' +
          i +
          ':</b><a href="/help/' +
          i +
          '">Ссылка ' +
          i +
          "</a>"
      )
      .join("")
  );
  await go("/torrent/145012");
  expect(await pg.locator(".reader-guide a").count()).toBe(3);
  pages["/advertise.php"] =
    '<b>Контакты</b><form action="/advertise.php"><p>Только по делу</p><input><input><input><textarea></textarea></form>';
  await go("/advertise.php");
  await pg.locator("#rm-main").getByText("Только по делу").waitFor();
});
it("removes chat from navigation and disables the embed on old links", async () => {
  await go();
  expect(await pg.getByRole("link", { name: "Чат", exact: true }).count()).toBe(
    0
  );
  await pg.getByRole("link", { name: "Комментарии", exact: true }).waitFor();
  pages["/jabber.php"] = '<iframe src="https://rutor.info/chat"></iframe>';
  await go("/jabber.php");
  await pg
    .locator("#rm-main")
    .getByRole("link", { name: "На главную" })
    .waitFor();
  expect(await pg.locator("#content iframe").isVisible()).toBe(false);
  expect(await pg.locator("#content iframe").getAttribute("src")).toBe(
    "about:blank"
  );
});
it("handles bookmark errors and login prompts without reloading", async () => {
  pages["/guest"] = detail.replace("$(this), 1", "$(this), 2");
  await go("/guest");
  await pg.route(
    "**/bookmarks.php",
    (r) => r.fulfill({ status: 503, body: "offline" }),
    { times: 1 }
  );
  await btn("В закладки").click();
  await btn("Ошибка. Повторить").click();
  await pg.getByText("Войдите для закладок").waitFor();
});
it("handles inline images, broken previews, mixed text, and nested spoilers", async () => {
  const wrap = (label: string, body: string) =>
    '<div class="hidewrap"><div class="hidehead">' +
    label +
    '</div><textarea class="hidearea">' +
    body +
    "</textarea></div>";
  pages["/mixed"] = detail.replace(
    "и архитектура",
    '<img style="float:left" src="/images/missing.jpg"><a id="inline" href="/images/1.jpg"><img src="/images/thumb-1.jpg"></a>' +
      wrap(
        "Кадры",
        '<b>Текст</b><br><a href="https://postimg.cc/DWXNbJGt"><img src="/images/missing.jpg"></a><img src="/images/3.jpg"><div class="hidewrap"><b class="hidehead">Далее</b><textarea class="hidearea">Ещё&lt;/textarea&gt;</div>'
      )
  );
  await ctx.route("https://postimg.cc/**", (r) => r.abort());
  await go("/mixed");
  await pg.getByText("Постер недоступен").waitFor();
  await pg.locator("#inline").click();
  await click("Закрыть галерею");
  await pg.locator(".gallery").waitFor({ state: "detached" });
  await btn("Кадры").click();
  await pg.getByText("Текст", { exact: true }).waitFor();
  await click("Открыть скриншот 1");
  await pg.locator(".gallery").waitFor();
  await pg.locator(".low-res").first().waitFor({ state: "detached" });
  await pg.keyboard.press("Escape");
});

it("restores text, comments and spoiler markup when switching off the extension", async () => {
  pages["/legacy"] = detail.replace(
    "и архитектура",
    '<br><br><br><div class="hidewrap"><div class="hidehead">Пример</div><textarea class="hidearea">Пояснение<img src="/images/3.jpg"></textarea></div>'
  );
  const popup = await ctx.newPage();
  try {
    await go("/legacy");
    expect(await pg.locator(".rm-description > br:visible").count()).toBe(0);
    await btn("Пример").click();
    await pg.locator(".spoiler-prose img").waitFor();
    await pg
      .locator(".rm-message")
      .first()
      .dispatchEvent("click", { ctrlKey: true });
    await popup.goto(popupURL);
    const toggle = popup.getByRole("switch").first();
    await toggle.click();
    await pg.locator("#rm-root").waitFor({ state: "detached" });
    expect(await pg.locator(".rm-accordion").count()).toBe(0);
    expect(await pg.locator("#details .hidewrap").isVisible()).toBe(true);
    expect(await pg.locator("#details br:not([data-rm-hidden])").count()).toBe(
      3
    );
    await pg.reload();
    await pg.locator("html:not([data-rm-loading])").waitFor();
    expect(await pg.locator("#rm-root").count()).toBe(0);
    await toggle.click();
    await pg.locator("#rm-main").waitFor();
  } finally {
    await popup.close();
  }
});
it("renders full LostPix screenshots and poster from thumbnail URLs", async () => {
  const base = "https://lostpix.com/";
  const file = "2026-11/14/s6ftwz75zlum9ld6bvg1k2c7f.png";
  const thumb = base + "thumbs/" + file,
    original = base + "img/" + file;
  pages["/lostpix"] = detail.replace(
    "и архитектура",
    '<img style="float:right" src="' +
      thumb +
      '"><a href="' +
      base +
      '?v=2026-11-14_s6ftwz75zlum9ld6bvg1k2c7f.png"><img src="' +
      thumb +
      '"></a>'
  );
  await ctx.route(base + "**", (r) =>
    r.fulfill({ path: path.join(ext, "128.png"), contentType: "image/png" })
  );
  await go("/lostpix");
  for (const action of [".poster-ready", ".rm-description a img"]) {
    await pg.locator(action).click();
    const image = pg.locator(".picture img:not(.low-res)").first();
    await image.waitFor();
    expect(await image.getAttribute("src")).toBe(original);
    expect(
      await image.evaluate((node) => getComputedStyle(node).objectFit)
    ).toBe("scale-down");
    await pg.locator('.original[href="' + original + '"]').waitFor();
    await pg.keyboard.press("Escape");
    await pg.locator(".gallery").waitFor({ state: "detached" });
  }
});
it("preserves forms with unknown actions and supports manual report copying", async () => {
  pages["/invalid-login"] = login.replace("recover1", "unknown");
  await go("/invalid-login");
  expect(await pg.locator("#content form").count()).toBe(3);
  await ctx.grantPermissions(["clipboard-write"], {
    origin: "https://rutor.info",
  });
  try {
    await go("/accordion");
    await btn("MediaInfo").click();
    await btn("Копировать отчёт").click();
    await pg.getByText("Скопировано").waitFor();
  } finally {
    await ctx.clearPermissions();
  }
});

it("cancels JavaScript URLs on the original page", async () => {
  await go("/");
  const prevented = await pg.evaluate(() => {
    const link = document.createElement("a");
    link.href = "javascript:void(0)";
    document.body.append(link);

    const blocked = !link.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true })
    );
    link.remove();

    return blocked;
  });

  expect(prevented).toBe(true);
});

it("keeps the first frame free of thumbnails while a large screenshot is downloading", async () => {
  const request = "https://rutor.info/images/full-delay.jpg";
  const gate = deferred<void>();
  const started = deferred<void>();

  pages["/slow-frame"] = detail.replace(
    "<b>Кинематограф</b>",
    '<a id="open-full" href="/images/full-delay.jpg"><img src="/images/preview-delay.jpg"></a>'
  );

  await pg.route(request, async (route) => {
    started.resolve();
    await gate.promise;
    await route.fulfill({
      path: path.join(ext, "128.png"),
      contentType: "image/png",
    });
  });

  try {
    await go("/slow-frame");
    await pg.locator("#open-full").click();
    await started.promise;

    const frame = pg.locator(".gallery .picture");

    await frame.locator(".slide-placeholder").waitFor();
    expect(await frame.locator("img:visible").count()).toBe(0);
    expect(await frame.locator("img").getAttribute("src")).toBe(request);

    gate.resolve();
    await frame.locator("img:visible").waitFor();
    expect(await frame.locator(".slide-placeholder,.low-res").count()).toBe(0);
    await pg.keyboard.press("Escape");
  } finally {
    gate.resolve();
    await pg.unroute(request);
  }
});

it("navigates through the compact catalog pager on a narrow phone", async () => {
  const pager =
    '<p align="center"><a href="/browse/0/1/0/0"><b>1 - 100</b></a> | <b>101 - 200</b> | <a href="/browse/2/1/0/0"><b>201 - 217</b></a></p>';

  pages["/browse/1/1/0/0"] = pager + home + pager;

  await go("/browse/1/1/0/0", 320);

  const nav = pg.getByRole("navigation", { name: "Страницы раздач" });

  expect(
    await nav.getByLabel("Предыдущая страница").getAttribute("href")
  ).toContain("/browse/0/1/0/0");
  expect(
    await nav.getByLabel("Следующая страница").getAttribute("href")
  ).toContain("/browse/2/1/0/0");
  expect(await pg.locator("#content p:visible").count()).toBe(0);

  await nav.getByRole("button", { name: /2 из 3/ }).click();
  await pg.getByRole("menuitem", { name: /Страница 3/ }).click();
  await pg.waitForURL("**/browse/2/1/0/0");
});

it("shows one search pager and preserves category and sort in page links", async () => {
  const pager = '<b>Страницы:  1 <a href="/search/1/4/010/0/test">2</a></b>';
  pages["/search/test"] =
    '<div id="index">' +
    pager +
    " Результатов поиска 142 (max. 2000)<table>" +
    row(1) +
    "</table>" +
    pager +
    "</div>";

  await go("/search/test");

  await pg.getByText("Найдено 142").waitFor();

  const next = pg.getByLabel("Следующая страница");

  expect(await next.getAttribute("href")).toContain("/search/1/4/010/0/test");
  expect(await pg.locator("#index:visible").count()).toBe(0);
  await btn("Название").click();
  await btn("Фильтры").click();
  await pg.locator('input[aria-label="Название на странице"]').fill("MP3");
  await next.click();
  await pg.waitForURL(
    "**/search/1/4/010/0/test?rm_text=MP3&rm_sort=name&rm_dir=asc"
  );
  await pg.locator('th.name[aria-sort="ascending"]').waitFor();
  expect(
    await pg.locator('input[aria-label="Название на странице"]').inputValue()
  ).toBe("MP3");
});
it("smart facets survive reload and only the preview button opens the sheet", async () => {
  const movie = "Пример (2025) WEB-DL 2160p HEVC | HDR10+ | D, HDrezka Studio";
  pages["/media-list"] =
    '<div id="index"><table>' +
    row(818).replace("Пример 818 (2025) MP3", movie) +
    row(819) +
    "</table></div>";
  let hits = 0;
  const url = "https://rutor.info/torrent/818";
  await pg.route(url, (r) => {
    hits++;
    if (hits === 1) return r.fulfill({ status: 503 });
    return r.fulfill({
      contentType: "text/html",
      body: detail.replace(
        "Кинематограф",
        '<img style="float:left" src="/images/cover.jpg"><script>neverRun()</script><br>Год: 2026<br>О фильме: Описание<br>Видео: 1080p'
      ),
    });
  });
  try {
    await go("/media-list");
    expect(hits).toBe(0);
    await pg.locator(".entrytitle").first().hover();
    expect(hits).toBe(0);
    await pg.locator(".preview-trigger").first().click();
    const panel = pg.locator(".release-preview");
    await panel.waitFor();
    expect((await panel.boundingBox()).width).toBeCloseTo(1366 * 0.5, 1);
    await expectBackdrop();
    await btn("Повторить").click();
    const image = pg.locator('[data-slot="sheet-content"] img');
    await image.waitFor();
    await expect
      .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
      .toBeGreaterThan(0);
    await image.dispatchEvent("error");
    await image.waitFor({ state: "detached" });
    await panel.getByText("Год", { exact: true }).waitFor();
    await panel.getByText("О раздаче", { exact: true }).waitFor();
    await panel
      .getByRole("table", { name: "Сведения" })
      .getByRole("rowheader", { name: "Год" })
      .waitFor();
    await panel
      .getByRole("table", { name: "Технические данные" })
      .getByRole("cell", { name: /1080p/ })
      .waitFor();
    await pg.keyboard.press("Escape");
    await btn("Фильтры").click();
    for (const [label, value] of [
      ["Качество", "2160p"],
      ["Год", "2025"],
      ["Озвучка", "HDrezka Studio"],
      ["HDR", "HDR10+"],
      ["Кодек", "H.265"],
    ]) {
      await pg.getByRole("combobox", { name: label, exact: true }).click();
      await pg.getByRole("option", { name: value, exact: true }).click();
    }
    expect(Object.fromEntries(new URL(pg.url()).searchParams)).toMatchObject({
      rm_quality: "2160p",
      rm_year: "2025",
      rm_voice: "HDrezka Studio",
      rm_hdr: "HDR10+",
      rm_codec: "H.265",
    });
    await pg.reload();
    await pg.locator(".entrytitle").first().waitFor();
    expect(await pg.locator(".entrytitle").count()).toBe(1);
    await btn("Сбросить").click();
    expect(new URL(pg.url()).search).toBe("");
    await fits();
  } finally {
    await pg.unroute(url);
  }
});

it("quotes without losing drafts, previews markup and restyles moderation actions", async () => {
  const pending =
    '<tr class="c_h"><td>Мой ник</td><td>19-12-2026 23:23</td><td>Оценил на: 10</td><td><span id="c_43"><a href="/comment.php?edit_comment=43"><img></a><a onclick="confirmation(43)"><img></a></span></td></tr><tr><td class="c_t"><b>Комментарий проверяется! Он будет виден после проверки.</b></td></tr>';
  pages["/torrent/816"] =
    detail
      .replace(
        "Текст комментария",
        "Текст комментария<br>Далее<fieldset>Чужая цитата</fieldset>"
      )
      .replace(
        "Чужая цитата</fieldset></td></tr>",
        "Чужая цитата</fieldset></td></tr>" + pending
      ) + '<div id="cem"><a href="/comment/816">Написать</a></div>';
  pages["/comment/816"] = editorForm(816).replace("100", "2000");
  await go("/torrent/816", 375);
  await pg.getByText("На проверке").waitFor();
  expect(
    await pg
      .getByRole("link", { name: "Редактировать комментарий" })
      .getAttribute("href")
  ).toBe("/comment.php?edit_comment=43");
  await pg.evaluate(() =>
    Reflect.set(
      window,
      "confirmation",
      (id: number) => (document.body.dataset.confirm = String(id))
    )
  );
  await btn("Удалить комментарий").click();
  expect(await pg.locator("body").getAttribute("data-confirm")).toBe("43");
  await btn("Написать комментарий").click();
  const input = pg.locator("#comment-text");
  await input.click();
  await pg.keyboard.insertText(
    "[b]Черновик[/b] [i]да[/i] [u]нет[/u] [pre]html[/pre] [color=blue]море[/color] [ul][*]один[/ul] [hide]секрет[/hide] [url]сайт[/url] [img]test[/img] :yes:"
  );
  await btn("Цитировать Автор").click();
  await input.locator("[data-bb=quote]").waitFor();
  await btn("Предпросмотр").click();
  const preview = pg.getByRole("region", { name: "Предпросмотр комментария" });
  await preview.locator("blockquote").waitFor();
  expect(await preview.innerText()).toContain("Черновик");
  expect(await preview.innerText()).not.toContain("Чужая цитата");
  await btn("Спойлер").click();
  await preview.getByText("секрет").waitFor();
  await btn("Изменить").click();
  expect(await input.innerText()).toContain("Черновик");
  expect(await input.innerText()).not.toContain("[b]");
  await fits();
});

it("syncs the latest episode and subscription count between the profile and popup", async () => {
  const popup = await ctx.newPage();
  popup.setDefaultTimeout(4000);
  try {
    await popup.goto(popupURL);
    await popup.getByRole("tab", { name: "Сериалы" }).click();
    await popup.evaluate(() =>
      chrome.storage.local.set({
        "series:819": {
          id: "819",
          latest: "821",
          title: "Пример / Example [02x01-07 из 08] (2026)",
        },
      })
    );
    await go("/profile.php", 320);
    const list = pg.locator(".series-list");
    await list.getByRole("heading", { name: "Отслеживание серий" }).waitFor();
    await list.getByText("Сезон 2 · Серия 7").waitFor();
    expect(await list.getByRole("link").getAttribute("href")).toBe(
      "/torrent/821"
    );
    expect(await list.locator('[data-slot="badge"]').innerText()).toBe("1");
    await fits();
    await btn("Перестать следить").click();
    await list.getByText("Нет подписок").waitFor();
    expect(await list.locator('[data-slot="badge"]').innerText()).toBe("0");
    await popup.getByText("Нет подписок").waitFor();
  } finally {
    await popup.evaluate(() => chrome.storage.local.remove("series:819"));
    await popup.close();
  }
});

it("series subscriptions and accent sync across popup and page, trailer loads only on demand", async () => {
  const title = "Пример / Example [01x01-06 из 08] (2026) WEB-DL 1080p";
  const url = "https://rutor.info/torrent/817";
  await pg.route(url, async (r) => {
    return r.fulfill({
      contentType: "text/html; charset=utf-8",
      body:
        "<!doctype html><title>Rutor :: " +
        title +
        '</title><body><div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content">' +
        detail.replace(
          "Кинематограф",
          '<img style="float:left" src="/images/cover.jpg"><a href="https://www.imdb.com/title/tt0903747/"><img src="/images/imdb/pic/x.gif" alt="IMDb"></a>'
        ) +
        "</div></div></body>",
    });
  });
  const searchYoutube = "https://www.youtube.com/results**";
  await ctx.route(searchYoutube, (r) =>
    r.fulfill({ body: "No matching videos" })
  );
  const cinema = "https://v3-cinemeta.strem.io/**";
  let requests = 0;
  await pg.route(cinema, (r) => {
    requests++;
    if (requests === 1)
      return r.fulfill({
        headers: { "access-control-allow-origin": "*" },
        json: {
          meta: {
            imdbRating: "8.5",
            cast: ["Тест"],
            videos: [
              { season: 1, number: 2, firstAired: "2026-02-08" },
              { season: 1, number: 1, firstAired: "2026-02-01" },
            ],
          },
        },
      });
    if (requests === 2)
      return r.fulfill({
        status: 503,
        headers: { "access-control-allow-origin": "*" },
      });
    return r.fulfill({
      headers: { "access-control-allow-origin": "*" },
      json: { meta: { trailerStreams: [{ ytId: "VFkjBy2b50Q" }] } },
    });
  });
  await pg.route("https://www.youtube-nocookie.com/**", (r) =>
    r.fulfill({ body: "player" })
  );
  const popup = await ctx.newPage();
  popup.setDefaultTimeout(4000);
  try {
    await go("/torrent/817");
    await pg.locator(".movie-aside").waitFor();
    const photo = pg.locator('.movie-cast [data-slot="avatar"]').first();
    expect(await photo.boundingBox()).toMatchObject({ width: 56, height: 72 });
    await pg
      .locator(".rm-description img[alt=IMDb]")
      .waitFor({ state: "hidden" });
    expect(requests).toBe(1);
    await btn("Следить за сериалом").click();
    await btn("Перестать следить").waitFor();
    await popup.goto(popupURL);
    await popup.getByRole("button", { name: "Синий" }).click();
    await pg.locator('#rm-root[data-accent="blue"]').waitFor();
    await popup.getByRole("button", { name: "Графит" }).click();
    await popup.getByRole("tab", { name: "Сериалы" }).click();
    await popup.getByText("Сезон 1 · Серия 6").waitFor({ timeout: 3000 });
    await popup.getByRole("button", { name: "Перестать следить" }).click();
    await popup.getByText("Нет подписок").waitFor({ timeout: 3000 });
    await pg.bringToFront();
    await btn("Следить за сериалом").waitFor();
    const poster = await pg.locator(".poster-ready").boundingBox();
    const trailer = await btn("Трейлер").boundingBox();
    expect(trailer.y - poster.y - poster.height).toBeCloseTo(8, 0);
    expect(trailer.width).toBeCloseTo(poster.width, 0);
    await btn("Трейлер").click();
    await expectBackdrop();
    await btn("Повторить").click({ timeout: 5000 });
    await pg
      .locator(
        'iframe[src="https://www.youtube-nocookie.com/embed/VFkjBy2b50Q"]'
      )
      .waitFor();
    expect(requests).toBe(3);
    await btn("Искать на YouTube").click();
    await pg.getByText("Трейлер не найден.").waitFor();
    await pg.keyboard.press("Escape");
    await pg.locator("iframe").waitFor({ state: "detached" });
  } finally {
    await popup.close();
    await pg.unroute(url);
    await pg.unroute(cinema);
    await ctx.unroute(searchYoutube);
    await pg.unroute("https://www.youtube-nocookie.com/**");
  }
});
it("loads the dubbed Kinopoisk player first and switches to Cinemeta if playback fails", async () => {
  const catalog = "https://www.kinopoisk.ru/film/9834156/video/";
  const widgets = "https://widgets.kinopoisk.ru/**";
  const cinema = "https://v3-cinemeta.strem.io/**";
  const youtube = "https://www.youtube-nocookie.com/**";
  const calls: string[] = [];
  pages["/torrent/894"] = detail.replace(
    "Кинематограф",
    '<a href="https://www.kinopoisk.ru/film/9834156/">KP</a> <a href="https://www.imdb.com/title/tt38773219/">IMDb</a>'
  );
  await ctx.route(catalog, (r) => {
    calls.push("kp");
    return r.fulfill({
      contentType: "text/html; charset=utf-8",
      body: '<a href="/film/9834156/video/111/">Трейлер</a><a href="/film/9834156/video/214616/">Трейлер (дублированный)</a>',
    });
  });
  await ctx.route(widgets, async (r) => {
    calls.push("player");
    await new Promise((resolve) => setTimeout(resolve, 300));
    return r.fulfill({ status: 404 });
  });
  await pg.route(cinema, (r) => {
    calls.push("cinemeta");
    return r.fulfill({
      headers: { "access-control-allow-origin": "*" },
      json: { meta: { trailerStreams: [{ ytId: "VFkjBy2b50Q" }] } },
    });
  });
  await pg.route(youtube, (r) => r.fulfill({ body: "Video" }));
  try {
    await go("/torrent/894");
    await expect.poll(() => calls).toEqual(["cinemeta"]);
    await btn("Трейлер").click();
    const player = pg.locator('iframe[title="Трейлер с Кинопоиска"]');
    await player.waitFor();
    expect(await player.getAttribute("src")).toContain(
      "player.html#9834156/214616"
    );
    await pg
      .locator('iframe[src*="youtube-nocookie"]')
      .waitFor({ timeout: 6000 });
    expect(calls).toEqual(["cinemeta", "kp", "player"]);
    await pg.keyboard.press("Escape");
  } finally {
    await ctx.unroute(catalog);
    await ctx.unroute(widgets);
    await pg.unroute(cinema);
    await pg.unroute(youtube);
  }
});

it("opens Ctrl Space search from the collapsed icon sidebar", async () => {
  await go();
  const sidebar = pg.locator('[data-slot="sidebar-content"]');
  expect(await sidebar.locator('a[href="/search/"]').count()).toBe(0);
  await click("Переключить меню");
  try {
    const rail = pg.locator("[data-collapsible=icon]");
    const home = rail.locator('a[href="/"]').last();
    await home.hover();
    await pg
      .locator("[data-slot=tooltip-content]")
      .getByText("Главная", { exact: true })
      .or(
        pg.locator("[data-slot=tooltip-content]").filter({ hasText: "Главная" })
      )
      .first()
      .waitFor();
    await pg.keyboard.press("Control+Space");
    const modal = pg.getByRole("dialog");
    const query = modal.getByLabel("Название раздачи");
    await query.waitFor();
    await expectBackdrop();
    expect(await query.evaluate((el) => el.matches(":focus"))).toBe(true);
    await query.fill("Тест");
    await pg.keyboard.press("Escape");
    await modal.waitFor({ state: "detached" });
  } finally {
    await click("Переключить меню");
  }
});
it("withholds Edit on Rutor denial and removes a redundant heading", async () => {
  pages["/torrent/179"] =
    detail.replace(
      "Кинематограф",
      '<b>Информация о фильме:</b><br>Тест<img src="/images/flag.png">'
    ) + '<div id="cem"><a href="/edit.php?edit=179">Редактировать</a></div>';
  pages["/edit.php"] = "<div class='error'>Нет доступа</div>";
  const denied = pg.waitForResponse((r) =>
    r.url().endsWith("/edit.php?edit=179")
  );
  await go("/torrent/179");
  await denied;
  await pg
    .locator(".rm-description img[data-rm-inline]")
    .waitFor({ state: "attached" });
  expect(await pg.locator(".facts").getByText("Редактировать").count()).toBe(0);
  expect(
    await pg
      .locator(".rm-description")
      .getByText("Информация о фильме:")
      .isVisible()
  ).toBe(false);
  pages["/edit.php"] = editForm;
});

it("loads movie scores inside the sheet and opens actor portraits in a separate tab", async () => {
  const page = "/torrent/492351";
  const item = detail.replace(
    "Кинематограф",
    '<a href="https://www.kinopoisk.ru/film/435/"></a><a href="https://www.imdb.com/title/tt0111161/"></a><a href="https://www.themoviedb.org/movie/278"></a>Жанр: Драма<br>Аудио#1: Русский<br>Стерео'
  );
  pages["/film-list"] =
    '<div id="index"><table>' +
    row(492351).replace("MP3", "WEB-DL 1080p") +
    "</table></div>";
  const actor = "https://www.kinopoisk.ru/name/102/";
  const routes: Record<string, string> = {
    ["https://rutor.info" + page]: item,
    "https://rating.kinopoisk.ru/435.xml":
      "<kp_rating>9.1</kp_rating><imdb_rating>9.3</imdb_rating>",
    "https://www.kinopoisk.ru/film/435/":
      '<h3>В ролях</h3><a href="/name/102/">Тим Роббинс</a>',
    "https://www.themoviedb.org/movie/278**":
      '<script type="application/ld+json">{"@type":"Movie","aggregateRating":{"ratingValue":8.7}}</script>',
    "https://v3-cinemeta.strem.io/**": '{"meta":{"id":"tt0111161"}}',
    [actor]: "Actor",
  };
  for (const [url, body] of Object.entries(routes))
    await ctx.route(url, (r) =>
      r.fulfill({
        body,
        contentType: "text/html; charset=utf-8",
        headers: { "access-control-allow-origin": "*" },
      })
    );
  const portrait =
    "https://st.kp.yandex.net/images/actor_iphone/iphone360_102.jpg";
  await ctx.route(portrait, (r) =>
    r.fulfill({ path: path.join(ext, "128.png"), contentType: "image/png" })
  );
  try {
    await go("/film-list");
    await pg.locator(".preview-trigger").first().click();
    const sheet = pg.locator(".release-preview");
    await expect
      .poll(() => sheet.locator(".movie-ratings strong").allTextContents())
      .toEqual(["9.1", "9.3", "8.7"]);
    await sheet.getByRole("rowheader", { name: "Аудио#1" }).waitFor();
    await sheet.getByText("Стерео", { exact: false }).waitFor();
    await pg.keyboard.press("Escape");
    await ctx.unroute("https://rutor.info" + page);
    pages[page] = item;
    await go(page);
    const photo = pg.locator(".movie-cast img").first();
    await photo.waitFor();
    expect(await photo.evaluate((el) => getComputedStyle(el).objectFit)).toBe(
      "cover"
    );
    const [tab] = await Promise.all([
      ctx.waitForEvent("page", { timeout: 3500 }),
      photo.click(),
    ]);
    try {
      await tab.waitForURL(actor, { timeout: 3000 });
      expect(pg.url()).toContain(page);
    } finally {
      await tab.close();
    }
  } finally {
    for (const url of [...Object.keys(routes), portrait])
      await ctx.unroute(url);
  }
}, 16000);

it("slides the release sheet and fades its backdrop in sync, respecting reduced motion", async () => {
  await pg.emulateMedia({ reducedMotion: "no-preference" });
  await go();
  const panel = pg.locator(".release-preview");
  const trigger = pg.locator(".preview-trigger").first();
  await pg.evaluate(() => {
    const host = document.getElementById("rm-root");
    host.shadowRoot.addEventListener("transitionrun", (event) => {
      const el = event.target as HTMLElement;
      if (!el.matches('.release-preview,[data-slot="sheet-overlay"]')) return;
      const phase = el.hasAttribute("data-ending-style") ? "out" : "in";
      const css = getComputedStyle(el);
      host.setAttribute(
        "data-" + phase + "-" + css.transitionProperty,
        css.transitionDuration + " " + css.transitionTimingFunction
      );
    });
  });
  await trigger.click();
  const host = pg.locator("#rm-root");
  await expect
    .poll(() => host.getAttribute("data-in-translate"))
    .toBe("0.44s cubic-bezier(0.32, 0, 0.24, 1)");
  expect(await host.getAttribute("data-in-opacity")).toBe(
    await host.getAttribute("data-in-translate")
  );
  await panel.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  await pg.keyboard.press("Escape");
  await panel.waitFor({ state: "detached" });
  expect(await host.getAttribute("data-out-translate")).toBe(
    "0.36s cubic-bezier(0.4, 0, 0.5, 1)"
  );
  expect(await host.getAttribute("data-out-opacity")).toBe(
    await host.getAttribute("data-out-translate")
  );
  await pg.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  await panel.waitFor();
  expect(
    await pg
      .locator('.release-preview,[data-slot="sheet-overlay"]')
      .evaluateAll((els) =>
        els.map((el) => getComputedStyle(el).transitionDuration)
      )
  ).toEqual(["0s", "0s"]);
  await panel.getByRole("button", { name: "Закрыть" }).click();
  await panel.waitFor({ state: "detached" });
  await pg.emulateMedia({ reducedMotion: "no-preference" });
});

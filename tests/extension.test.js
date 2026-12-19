import { it, beforeAll, afterAll, expect, afterEach } from "vitest";
import { chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";
import { categories } from "../data";
const ext = path.resolve("dist");
let ctx,
  pg,
  files = 0,
  mode = "ok",
  popupURL;
const errors = [];
const row = (i) =>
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
    (_, i) => '<a href="/tag/1/' + i + '">Жанр ' + i + "</a>",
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
      "</td></tr>",
  ).join("") +
  "</table></div>";
const pages = {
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
    "ms-playwright/chromium-1255/chrome-win64/chrome.exe",
  );
  ctx = await chromium.launchPersistentContext("", {
    headless: true,
    executablePath:
      process.env.CHROME_FOR_TESTING ||
      (fs.existsSync(win) ? win : chromium.executablePath()),
    args: ["--disable-extensions-except=" + ext, "--load-extension=" + ext],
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
    .getAttribute("id");
  popupURL = "chrome-extension://" + id + "/popup.html";
  await ctx.route("https://rutor.info/**", async (r) => {
    const pathname = new URL(r.request().url()).pathname;
    if (pathname.startsWith("/images/")) {
      if (pathname.endsWith("missing.jpg")) return r.abort();
      if (pathname.endsWith("poster.jpg"))
        await new Promise((resolve) => setTimeout(resolve, 560));
      return r.fulfill({
        path: path.join(ext, "128.png"),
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
    if (pathname === "/bookmarks.php")
      return r.fulfill({
        body: r.request().postData()?.includes("torrent_id=1") ? "3" : "0",
      });
    if (!r.request().isNavigationRequest()) return r.abort();
    return r.fulfill({
      contentType: "text/html; charset=utf-8",
      body:
        '<!doctype html><html><head><title>Rutor :: Тест</title></head><body><div id="all"><div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content">' +
        (pages[pathname] || home) +
        "</div></div></div></body></html>",
    });
  });
}, 20000);
afterAll(async () => ctx?.close());
afterEach(() => expect(errors.splice(0)).toEqual([]));
async function go(url = "/", width = 1366) {
  await pg.setViewportSize({ width, height: 820 });
  await pg.goto("https://rutor.info" + url, { waitUntil: "domcontentloaded" });
  await pg.locator("#rm-main").waitFor();
}
const btn = (name) => pg.getByRole("button", { name, exact: true });
const click = (label) =>
  pg
    .locator('[aria-label="' + label + '"]')
    .first()
    .click();
const fits = async () =>
  expect(
    await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
it("opens an actual subcategory, follows category titles and tags in the same tab", async () => {
  await go();
  await btn("Подкатегории раздела Фильмы").click();
  await pg.getByRole("link", { name: "Наши фильмы", exact: true }).click();
  await pg.waitForURL("**/nashe_kino");
  await pg.locator('a[href="/categories"]').first().click();
  await pg.locator(".category").first().waitFor();
  expect(
    await pg
      .locator(".category [data-slot=card-title] a")
      .evaluateAll((nodes) => nodes.map((a) => a.pathname)),
  ).toEqual(categories.map((c) => "/" + c[1]));
  await btn("Ещё 2").click();
  await pg.locator('.category a[href="/tag/1/5"]').click();
  await pg.waitForURL("**/tag/1/5");
  expect(ctx.pages()).toHaveLength(1);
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
it("uses combobox, select and dropdown in advanced search", async () => {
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
  await click("Порядок сортировки");
  await pg.getByRole("menuitemradio", { name: "По возрастанию" }).click();
  await btn("Найти раздачи").click();
  await pg.waitForURL("**/search/0/8/100/1/linux");
});
it("opens and clears the calendar", async () => {
  await go("/browse/");
  await click("С даты Любая дата");
  await pg.getByRole("grid").first().waitFor();
  await btn("Очистить дату").click();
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
it("sorts, filters, resets, switches to cards and back", async () => {
  await go();
  await btn("Сиды").click();
  await pg.locator('.entrytitle[href$="/124"]').waitFor();
  await btn("Фильтры").click();
  await pg.getByRole("switch").first().click();
  await pg.locator('input[aria-label="Название на странице"]').fill("xyz");
  await btn("Сбросить фильтры").click();
  await click("Карточки");
  await pg.locator(".entry-card").first().waitFor();
  await click("Список");
  await pg.locator(".listing").first().waitFor();
});
it("loads related rows, readable prose, files, retry, cache and bookmark states", async () => {
  await go("/torrent/1");
  expect(await pg.locator(".related .entrytitle").count()).toBe(1);
  expect(await pg.locator(".rm-message").innerText()).toContain("комментария");
  expect(
    await pg
      .locator(".rm-description")
      .evaluate((el) => [
        getComputedStyle(el).fontSize,
        getComputedStyle(el).wordBreak,
      ]),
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
  ]) {
    const form = pg.locator('.account form[action$="?' + key + '"]');
    expect(
      await form.evaluate((f) => [f.method, ...new FormData(f).keys()]),
    ).toEqual(["post", ...names]);
    await form.getByRole("button", { name: action, exact: true }).click();
  }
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
  await pg.getByRole("link", { name: "Фильмы", exact: true }).click();
  await pg.waitForURL("**/kino");
});
it.each(Object.keys(pages))(
  "avoids overflow at 320px with reduced motion on %s",
  async (url) => {
    await pg.emulateMedia({ reducedMotion: "reduce" });
    await go(url, 320);
    await fits();
  },
);

it("loads long threads in batches, expands on find and follows direct links", async () => {
  await go("/thread");
  expect(await pg.locator(".message").count()).toBeLessThan(140);
  await pg.keyboard.press("Control+f");
  await pg.locator("[data-comment=c_139]").waitFor({ state: "attached" });
  await go("/thread#c_110");
  await pg.locator("[data-comment=c_110]").waitFor();
});
it("keeps the footer below short content and navigates to help", async () => {
  await go("/users.php");
  const footer = pg.locator("footer.site-end");
  expect(
    await footer.evaluate((el) => el.getBoundingClientRect().bottom),
  ).toBeGreaterThan(790);
  await footer.getByText("Помощь").click();
  await pg.waitForURL("**/torrent/145012");
});
it("scopes network rules to Rutor and excludes site libraries", () => {
  const rules = JSON.parse(
    fs.readFileSync(path.join(ext, "rules.json"), "utf8"),
  );
  expect(
    rules.every(
      (r) =>
        r.condition.initiatorDomains.join() === "rutor.info" &&
        r.action.type === "block",
    ),
  ).toBe(true);
  expect(
    rules.find((r) => r.condition.resourceTypes.includes("script")).condition
      .excludedRequestDomains,
  ).toContain("cdnbunny.org");
});

it("opens legacy target links in this tab and suppresses window.open", async () => {
  pages["/popup-test"] =
    '<a href="/kino" target="_blank" id="new" onmousedown="window.open(&quot;/other&quot;)" onclick="window.open(&quot;/other&quot;);return false">Переход</a>';
  await go("/popup-test");
  const popups = [];
  const onPage = (p) => popups.push(p);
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
it("opens an accessible accordion, renders readable fields and preserves safe links", async () => {
  pages["/accordion"] = detail.replace(
    "и архитектура",
    '<div class="hidewrap"><div class="hidehead">MediaInfo:</div><div class="hidebody"></div><textarea class="hidearea">General<br />Format : MP4<br />ID : ' +
      "1234567890".repeat(12) +
      '</textarea></div><div class="hidewrap"><div class="hidehead">Ссылки</div><div class="hidebody"></div><textarea class="hidearea"><a href="/kino" target="_blank">Кино</a><script>window.open("/other")</script></textarea></div>',
  );
  await go("/accordion", 375);
  await btn("MediaInfo").focus();
  await pg.keyboard.press("Enter");
  await pg.locator(".media-report").getByText("MP4").waitFor();
  expect(await btn("MediaInfo").getAttribute("aria-expanded")).toBe("true");
  await fits();
  await btn("MediaInfo").click();
  await btn("Ссылки").click();
  await pg.locator(".spoiler-prose a").click();
  await pg.waitForURL("**/kino");
  expect(ctx.pages()).toHaveLength(1);
});
it("keeps the release menu labels on a single line", async () => {
  pages["/menu-test"] = detail.replace(
    ">Файл</a>",
    '>Файл</a><a href="/help">Как тут качать?</a><a href="#" onclick="addEngine()">Добавить rutor.info в поисковую строку</a>',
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
      }),
    ),
  ).toEqual([1, 1]);
  await pg.getByRole("menuitem", { name: "Поиск из адресной строки" }).click();
  await pg.getByText("https://rutor.info/search/%s").waitFor();
});
const screens = Array.from(
  { length: 5 },
  (_, i) =>
    '<a href="/images/' +
    (i === 2 ? "missing" : i) +
    '.jpg" target="_blank"><img src="/images/thumb-' +
    i +
    '.jpg"></a>',
).join("");
pages["/gallery"] = detail.replace(
  "<b>Кинематограф</b>",
  '<img src="/images/poster.jpg" style="float:right"><div class="hidewrap"><div class="hidehead">Скриншоты</div><div class="hidebody"></div><textarea class="hidearea">' +
    screens +
    "</textarea></div>",
);
it("aligns the header separator with search", async () => {
  await go();
  const center = async (sel) =>
    pg.locator(sel).evaluate((el) => {
      const box = el.getBoundingClientRect();
      return box.top + box.height / 2;
    });
  expect(
    Math.abs(
      (await center('.page-bar > [data-slot="separator"]')) -
        (await center(".quick-search")),
    ),
  ).toBeLessThan(1);
});
it("reserves the poster size during loading and opens full screen", async () => {
  await go("/gallery");
  const placeholder = pg.locator(".poster-placeholder");
  await placeholder.waitFor();
  const start = await pg.locator(".poster").boundingBox();
  await pg.locator(".poster-ready").waitFor();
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
    "https://rutor.info/images/poster.jpg",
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
  },
);

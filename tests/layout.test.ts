// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";

import { attachContent } from "@/core/site/adapters/attach-content";
import { collectPage } from "@/core/site/services/collect-page";
import { readBrowsePages } from "@/core/site/services/read-browse-pages";
import { imageLabel } from "@/core/site/services/image-label";
import { readSearchPages } from "@/core/site/services/read-search-pages";
import { compactProse } from "@/features/release/lib/compact-prose";
import { findRedundantSpacing } from "@/features/release/lib/find-redundant-spacing";
import { parseSpoilerBody } from "@/features/release/lib/parse-spoiler-body";

afterEach(() => {
  document.body.replaceChildren();
});

it("preserves text between line breaks and rejects fake adjacency across text nodes", () => {
  const root = parseSpoilerBody("Начало<br>Продолжение<br>Конец");

  expect(findRedundantSpacing(root)).toEqual([]);
});

it("trims breaks inside inline wrappers but preserves paragraphs and code", () => {
  const root = parseSpoilerBody(
    "<br><strong><br>Название<br>Год</strong><br> &nbsp;<br><br>Описание<br><hr><br><hr><pre><br>line<br></pre><br>"
  );

  compactProse(root);

  expect(root.querySelectorAll("hr")).toHaveLength(1);
  expect(root.querySelectorAll("strong br")).toHaveLength(1);
  expect(root.querySelectorAll("pre br")).toHaveLength(2);
  expect(root.querySelectorAll("br")).toHaveLength(5);
});

it("ignores hidden posters and counts an accordion as a block without mutating its source", () => {
  const root = document.createElement("article");
  root.innerHTML =
    '<a data-rm-hidden><img src="/poster"></a><br><br>Описание<br><div class="rm-accordion"></div><br><br>Текст';
  const original = root.innerHTML;

  expect(findRedundantSpacing(root)).toHaveLength(5);
  expect(root.innerHTML).toBe(original);
});

it("keeps all team crests together and restores the original description on teardown", async () => {
  const images =
    '<img src="/one.jpg"> <img src="/two.jpg"> <img src="/three.jpg">';
  document.body.innerHTML = `<div id="menu"><a href="/top">Топ</a></div>
    <div id="ws"><div id="content">
      <div id="download"><a href="/download/1">Файл</a></div>
      <table id="details"><tr><td></td><td><br>${images}<br>Команды: А и Б</td></tr></table>
    </div></div>`;
  const page = await collectPage();
  const host = document.createElement("div");

  attachContent(page, host);

  expect(page.info.poster).toBeUndefined();
  expect(host.querySelectorAll("img[data-rm-crest]")).toHaveLength(3);

  page.detach();

  expect(document.querySelectorAll("#details img")).toHaveLength(3);
  expect(document.querySelector("[data-rm-crest]")).toBeNull();
});

it.each(["Вид спорта: снукер", "Версия программы: 2.0"])(
  "detects a single leading cover for %s",
  async (description) => {
    document.body.innerHTML = `<div id="menu"><a href="/top">Топ</a></div>
      <div id="ws"><div id="content">
        <div id="download"><a href="/download/1">Файл</a></div>
        <table id="details"><tr><td></td><td><br><img src="/cover.jpg"><br>${description}</td></tr></table>
      </div></div>`;
    const page = await collectPage();

    attachContent(page, document.createElement("div"));

    expect(page.info.poster).toBe(new URL("/cover.jpg", location.href).href);
    page.detach();
  }
);

it("uses the first range as the page size even on a short final page", () => {
  const pager = document.createElement("p");
  pager.innerHTML =
    '<a href="/browse/0/1/0/0"><b>1&nbsp;-&nbsp;100</b></a><b>101 - 134</b>';

  expect(readBrowsePages(pager).at(-1)).toMatchObject({
    number: 2,
    range: "101–134",
    href: undefined,
  });
});

it("leaves unrecognized page links in the original document", () => {
  const index = document.createElement("div");
  index.innerHTML =
    '<b>Страницы: 1 <a href="https://example.org/search/1">2</a></b>';

  expect(readSearchPages(index)).toBeUndefined();

  index.innerHTML = '<b>1 - 100</b><a href="/profile"><b>101 - 102</b></a>';

  expect(readBrowsePages(index)).toEqual([]);
});

it("keeps the active search page when whitespace separates adjacent links", () => {
  const index = document.createElement("div");
  index.innerHTML =
    '<b>Страницы: <a href="/search/0/1/test">1</a> 2 <a href="/search/2/1/test">3</a> </b>';

  expect(readSearchPages(index).pages.map((page) => page.number)).toEqual([
    1, 2, 3,
  ]);
});

it("retains a single unrecognized pager below a listing", async () => {
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content"><div id="index"><table><tr><td>12 дек 25</td><td><a href="/torrent/1">Кино</a><a href="/download/1">ZIP</a></td><td>1 GB</td><td>1</td></tr></table></div><p align="center"><a href="/browse/1">2</a></p></div></div>';

  const page = await collectPage();

  attachContent(page, document.createElement("div"));

  expect(page.pagination).toBeUndefined();
  expect(page.pager.hasAttribute("data-rm-hidden")).toBe(false);

  page.detach();
});

it("derives labels for legacy reactions, linked images and host badges", () => {
  const root = document.createElement("section");

  root.innerHTML =
    '<img src="/t/smilies/thankyou.gif"><a href="https://www.example.org/page"><img src="/badge"></a><a href="/original.png"><img src="/thumb"></a><img title="Обложка" src="/poster">';

  expect([...root.querySelectorAll("img")].map(imageLabel)).toEqual([
    "Спасибо",
    "Перейти на example.org",
    "Открыть изображение",
    "Обложка",
  ]);
});

it("preserves existing alt text and restores an unlabeled comment image on teardown", async () => {
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content"><div id="bolder"><table><tr class="c_h"><td>Автор</td></tr><tr><td class="c_t"><img src="/one"><img alt="Кадр" src="/two"></td></tr></table></div></div></div>';
  const page = await collectPage();
  const host = document.createElement("div");

  attachContent(page, host);

  expect(host.querySelector('img[src="/one"]').getAttribute("aria-label")).toBe(
    "Иллюстрация"
  );
  expect(host.querySelector('img[alt="Кадр"]').hasAttribute("aria-label")).toBe(
    false
  );

  page.detach();

  expect(document.querySelector(".c_t img[aria-label]")).toBeNull();
});

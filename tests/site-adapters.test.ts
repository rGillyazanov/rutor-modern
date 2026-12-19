// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";

import { findOriginalImage } from "@/core/media/find-original-image";
import { getViewerUrl } from "@/core/media/get-viewer-url";
import { attachContent } from "@/core/site/adapters/attach-content";
import { createDomBridge } from "@/core/site/adapters/create-dom-bridge";
import { collectPage } from "@/core/site/services/collect-page";
import { readCatalog } from "@/core/site/services/read-catalog";
import { fetchFiles } from "@/features/release/api/fetch-files";
import { compactProse } from "@/features/release/lib/compact-prose";
import { parseSpoilerBody } from "@/features/release/lib/parse-spoiler-body";

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

async function readFixture(content: string) {
  document.body.innerHTML = `<div id="menu"><a href="/top">Топ</a></div>
    <div id="ws"><div id="content">${content}</div></div>`;

  return collectPage();
}

it("restores the original empty search and keeps the query in the title", async () => {
  const page = await readFixture(
    `<fieldset><input id="inputtext_id" value="Проверка"><select id="category_id"></select></fieldset><div id="index"></div>`
  );

  attachContent(page, document.createElement("div"));

  expect(page.title).toBe("Поиск «Проверка»");
  expect(page.index.hasAttribute("data-rm-hidden")).toBe(true);
  page.detach();
  expect(page.index.hasAttribute("data-rm-hidden")).toBe(false);
});

it("skips column headers, hides the duplicate pager and tolerates a comment without a body", async () => {
  const page =
    await readFixture(`<p align="center"><a href="/browse/1">2</a></p>
   <div id="index"><table>
   <tr><th>Название</th></tr>
   <tr><td>12 дек 25</td><td><a href="/torrent/1">Кино</a><a href="/download/1">ZIP</a></td><td>1 GB</td><td>1</td></tr>
   </table></div><p align="center"><a href="/browse/1">2</a></p>
   <div id="bolder"><table><tr class="c_h"><td>Автор</td></tr></table></div>`);

  attachContent(page, document.createElement("div"));

  expect(page.groups[0].rows).toHaveLength(1);
  expect(page.pager.hasAttribute("data-rm-hidden")).toBe(true);
  expect(page.index.nextElementSibling.hasAttribute("data-rm-hidden")).toBe(
    false
  );
  expect(page.messages).toEqual([]);

  page.detach();
  expect(page.pager.hasAttribute("data-rm-hidden")).toBe(false);
});

it("ignores missing DOM targets and unpaired headings", async () => {
  const page = await readFixture("<h2>Нет разделов</h2>");
  const bridge = createDomBridge(page, document.createElement("div"));
  const missing = page.content.querySelector("aside");

  bridge.hide(missing);
  expect(bridge.move(missing, "sidebar")).toBeUndefined();
  expect(readCatalog(page.content).extra).toEqual([]);

  page.detach();
  expect(page.content.textContent).toBe("Нет разделов");
});

it("preserves preformatted lines and existing list boundaries", () => {
  const content = parseSpoilerBody(
    "<pre><div><br><br><br>code</div></pre><ul><li>one</li><li>two</li></ul>"
  );

  compactProse(content);

  expect(content.querySelectorAll("pre br")).toHaveLength(3);
  expect(content.querySelectorAll("ul")).toHaveLength(1);
  expect(content.querySelectorAll("ul > li")).toHaveLength(2);
});

it("supports image_src and ignores unrelated or invalid viewer metadata", () => {
  const image = "https://i.postimg.cc/abcdefgh/photo.png";
  const html = `<meta name="author" content="author"><link rel="image_src" href="${image}">`;

  expect(getViewerUrl(null)).toBeUndefined();
  expect(findOriginalImage("https://example.com", html)).toBeUndefined();
  expect(findOriginalImage("https://postimg.cc/DWXNbJGt", html)).toBe(image);
});

it("rejects unsuccessful list markup even on a 200 response", async () => {
  vi.stubGlobal(
    "fetch",
    async () => new Response("<div>Войдите на сайт</div>")
  );

  await expect(
    fetchFiles("/descriptions/1.files", new AbortController().signal)
  ).rejects.toThrow("Invalid file list");
});

it("prevents a second render while a page is still being collected", async () => {
  const { RutorExtension } = await import("@/app/rutor-extension");
  const { settingsStore } = await import("@/core/preferences/settings-store");
  const onWatch = vi
    .spyOn(settingsStore, "watch")
    .mockImplementation((render) => render());
  const onLoad = vi.spyOn(settingsStore, "load").mockResolvedValue(undefined);
  const extension = new RutorExtension();

  try {
    await extension.start();
    expect(onLoad).toHaveBeenCalledOnce();
    expect(onWatch).toHaveBeenCalledOnce();
    expect(document.querySelector("#rm-root")).toBeNull();
  } finally {
    onWatch.mockRestore();
    onLoad.mockRestore();
  }
});

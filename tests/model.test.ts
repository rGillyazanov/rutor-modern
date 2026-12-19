// @vitest-environment jsdom
import { vi, it, expect, afterEach } from "vitest";

import { categories } from "@/core/contents/categories";
import { defaultFilters } from "@/core/listing/contents/default-filters";
import { defaultSort } from "@/core/listing/contents/default-sort";
import { filterReleases } from "@/core/listing/services/filter-releases";
import { findOriginalImage } from "@/core/media/find-original-image";
import { getViewerUrl } from "@/core/media/get-viewer-url";
import { resolveImage } from "@/core/media/resolve-image";
import { attachContent } from "@/core/site/adapters/attach-content";
import { collectPage } from "@/core/site/services/collect-page";
import { readCatalog } from "@/core/site/services/read-catalog";
import { readReleaseRow } from "@/core/site/services/read-release-row";
import { buildSearchUrl } from "@/features/catalog/services/build-search-url";
import { formatSearchDate } from "@/features/catalog/services/format-search-date";
import { parseSearchDate } from "@/features/catalog/services/parse-search-date";
import { readSearchOptions } from "@/features/catalog/services/read-search-options";
import { validateSearch } from "@/features/catalog/services/validate-search";
import { compactProse } from "@/features/release/lib/compact-prose";
import { parseSpoilerBody } from "@/features/release/lib/parse-spoiler-body";
import { readMediaReport } from "@/features/release/lib/read-media-report";
import { parseTrackerDate } from "@/shared/lib/parse-tracker-date";

afterEach(() => document.body.replaceChildren());

it.each(categories)("category %i resolves to /%s", (id, slug, label) => {
  const { rows } = readCatalog(document.body);
  expect(rows.find((r) => r.id === id)).toMatchObject({
    label,
    href: "/" + slug,
  });
  expect(
    buildSearchUrl(
      readSearchOptions({ path: "/browse/0/" + id + "/9/3", category: [id] })
    )
  ).toBe("/browse/0/" + id + "/9/3");
});

it("retains the page order and does not mutate rows", () => {
  const rows = [
    { name: "Кино 10", seeds: 0, type: "film" },
    { name: "Кино 2", seeds: 9, type: "film" },
    { name: "А", type: "book", seeds: 1 },
  ];
  const g = [{ rows }];
  expect(filterReleases(g, defaultFilters, defaultSort)).toBe(g);
  expect(
    filterReleases(
      g,
      { text: " КИнО ", kind: "film", alive: true },
      defaultSort
    )[0].rows
  ).toEqual([rows[1]]);
  expect(
    filterReleases(g, defaultFilters, { key: "name", dir: 1 })[0].rows
  ).toEqual([rows[2], rows[1], rows[0]]);
  expect(
    filterReleases(g, defaultFilters, { key: "seeds", dir: -1 })[0].rows
  ).toEqual([rows[1], rows[2], rows[0]]);
  expect(
    filterReleases(g, { ...defaultFilters, text: "нет" }, defaultSort)
  ).toEqual([]);
});

it("round trips options and safely encodes a query", () => {
  const v = readSearchOptions({
    path: "/search/0/1/210/3/abc",
    category: [1],
    search: " abc /?& ",
  });
  expect(buildSearchUrl(v)).toBe("/search/0/1/210/3/abc%20%2F%3FAND");
  expect(validateSearch({ ...v, query: " юя " })).toContain("3");
});

it("validates leap days, partial dates, and reversed dates", () => {
  expect(parseSearchDate("29.02.2025")).toBeUndefined();
  expect(formatSearchDate(parseSearchDate("29.02.2024"))).toBe("29.02.2024");
  const v = readSearchOptions({ path: "/browse/0/0/1/4;31.12.2025;" });
  expect(buildSearchUrl(v)).toBe("/browse/0/0/1/4;31.12.2025;");
  expect(
    validateSearch({ ...v, end: parseSearchDate("01.02.2025") })
  ).toBeTruthy();
});

it.each([
  ["FLAC", "audio"],
  ["1080p", "film"],
  ["PDF", "book"],
  ["Linux", "soft"],
  ["PC", "game"],
  ["S01", "series"],
])("parses %s and metadata", (tag, type) => {
  document.body.innerHTML =
    '<table><tr><td>12 дек 25</td><td><a href="/torrent/1">Название (2025) ' +
    tag +
    '</a><a href="/download/1"></a></td><td>3</td><td>1,5 GB</td><td><span class="green">8</span></td></tr></table>';
  const row = document.querySelector("tr");
  expect(readReleaseRow(row)).toMatchObject({
    type,
    year: "2025",
    comments: "3",
    time: Date.UTC(2025, 11, 12),
    bytes: 1.5 * 1024 ** 3,
    seeds: 8,
    leeches: 0,
  });
  row.cells[2].remove();
  expect(readReleaseRow(row).comments).toBe("");
  row.querySelector("a").remove();
  expect(readReleaseRow(row)).toBeNull();
});

it("keeps tag URLs, rejects cross-site links and derives missing names", () => {
  document.body.innerHTML =
    '<h2><a href="/kino">Кино</a></h2><h3>Жанр: <a href="/tag/1/Drama"></a><a href="https://invalid.example/">реклама</a></h3>';
  expect(readCatalog(document.body).rows[0].items).toEqual([
    { label: "Drama", group: "Жанр", href: "/tag/1/Drama" },
  ]);
});

it("skips foreign markup and reverses the bridge without cloning rich content", async () => {
  expect(await collectPage()).toBeUndefined();
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content"><div id="index"><table><tr><td><a href="/torrent/2">Unknown</a></td></tr></table></div><div id="bolder"><table><tr class="c_h"><td>Автор</td></tr><tr><td class="c_t"><b>Комментарий</b></td></tr></table></div></div></div>';
  const before = document.body.innerHTML,
    b = document.querySelector("b"),
    p = await collectPage();
  expect(p.groups).toHaveLength(0);
  const host = document.createElement("div");
  attachContent(p, host);
  expect(host.querySelector(".rm-message b")).toBe(b);
  p.detach();
  expect(document.body.innerHTML).toBe(before);
  expect(document.querySelector("b")).toBe(b);
});

it("recognizes a leading poster without float and restores it on disable", async () => {
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content"><div id="download"><a href="/download/1">Скачать</a></div><table id="details"><tr><td></td><td><br><img src="https://example.org/poster.jpg"><br><b>Год выпуска</b> 2026</td></tr></table></div></div>';
  const p = await collectPage();
  attachContent(p, document.createElement("div"));
  expect(p.info.poster).toBe("https://example.org/poster.jpg");
  p.detach();
  expect(
    document.querySelector("#details img").hasAttribute("data-rm-hidden")
  ).toBe(false);
});

it.each([
  [
    "14-11-2026 11:19:18 (1 месяц назад)",
    "14 ноя 2026, 11:19",
    "2026-11-14T11:19:18",
  ],
  [
    "19-01-2038 6:14:07 (-349794595 секунд назад)",
    "19 янв 2038, 06:14",
    "2038-01-19T06:14:07",
  ],
  ["29-Ноя", "29 ноя", "11-29"],
  ["09 май 24", "9 мая 2024", "2024-05-09"],
  ["02.01.2026", "2 янв 2026", "2026-01-02"],
])("normalizes site date %s", (input, label, iso) => {
  expect(parseTrackerDate(input)).toMatchObject({ label, iso });
});

it.each(["31.02.2026", "note", "23-11-2026 31:04:00"])(
  "preserves unknown date %s",
  (s) => expect(parseTrackerDate(s)).toBeNull()
);

it("retains the original values and sections of MediaInfo", () => {
  const report = readMediaReport(
    "General<br />\nDuration   : 01:23:45<br /><br />Video<br />Width : 1 920 pixels<br />"
  );
  expect(report.groups).toEqual([
    { name: "General", fields: [["Duration", "01:23:45"]] },
    { name: "Video", fields: [["Width", "1 920 pixels"]] },
  ]);
});

it("recognizes original files, viewer pages and matching FastPic or ImageBan thumbnails", () => {
  const thumb = "https://i129.fastpic.org/thumb/2026/1107/ab/_01ab.jpeg";
  const url = "https://fastpic.org/view/129/2026/1107/_01ab.png.html";
  expect(resolveImage(thumb, url)).toEqual({
    thumb,
    original: url,
    full: "https://i129.fastpic.org/big/2026/1107/ab/_01ab.png",
  });
  expect(resolveImage(thumb, "https://img.example/t.png").full).toBe(
    "https://img.example/t.png"
  );
  expect(resolveImage(thumb, "https://img.example/t").full).toBe(thumb);
  expect(
    resolveImage("https://i1.imageban.ru/thumbs/2024.07.15/a.png").full
  ).toBe("https://i1.imageban.ru/out/2024/07/15/a.png");
  expect(resolveImage("javascript:alert(0)")).toBeUndefined();
});

it("trims empty lines around a list without losing intentional paragraphs", () => {
  const fragment = parseSpoilerBody(
    "<br>  <br><br><li>A<br><li>B<br><br>Заключение<br><br>"
  );
  compactProse(fragment);
  expect(fragment.firstElementChild.nodeName).toBe("UL");
  expect(fragment.querySelectorAll("li")).toHaveLength(2);
  expect(fragment.querySelectorAll("br")).toHaveLength(2);
  expect(fragment.textContent).toContain("Заключение");
});

it("extracts direct public Postimages links instead of the thumbnail", () => {
  const source = "https://postimg.cc/DWXNbJGt";
  expect(
    findOriginalImage(
      source,
      '<meta property="og:image" content="https://i.postimg.cc/pdGM4KLX/Bezymannyj.png">'
    )
  ).toBe("https://i.postimg.cc/pdGM4KLX/Bezymannyj.png");
  expect(
    findOriginalImage(
      source,
      '<meta property="og:image" content="https://i.postimg.cc/DWXNbJGt/small.png">'
    )
  ).toBeUndefined();
  expect(
    findOriginalImage(
      source,
      '<meta property="og:image" content="https://invalid.example/photo.png">'
    )
  ).toBeUndefined();
});

it("limits background lookups to known viewer URLs and validates the image identifier", () => {
  const id = "2bb2d30d4c3b65f4d646395b4c878e22";
  const source =
    "https://fastpic.org/fullview/129/2026/1107/_" + id + ".png.html";
  const target = "https://i129.fastpic.org/big/2026/1107/22/_" + id + ".png";
  expect(getViewerUrl(source)).toBe(source);
  expect(findOriginalImage(source, '<img id="pic" src="' + target + '">')).toBe(
    target
  );
  expect(findOriginalImage(source, "-")).toBeUndefined();
  expect(
    findOriginalImage(
      source,
      '<img id="pic" src="' + target.replace(id, "other") + '">'
    )
  ).toBeUndefined();
  for (const path of [
    "https://postimg.cc.evil.tld/12345678",
    "https://postimg.cc:444/12345678",
    "https://fastpic.org/admin",
    "data:text/plain,abc",
  ])
    expect(getViewerUrl(path)).toBeUndefined();
});

it("resolves signed FastPic originals from public fullview links without using thumbnails or download links", () => {
  const name = "_e7e0f2e98487a133f6ec5936c9e80118";
  const viewer = "https://fastpic.org/view/129/2026/1218/" + name + ".png.html";
  const thumb = "https://i129.fastpic.org/thumb/2026/1218/18/" + name + ".jpeg";
  const big = thumb.replace("/thumb/", "/big/").replace(".jpeg", ".png");
  const signed = big + "?md5=test&amp;expires=1900000000";
  const url = signed.replace("&amp;", "&");
  expect(getViewerUrl(viewer)).toBe(viewer.replace("/view/", "/fullview/"));
  expect(resolveImage(thumb, viewer)).toEqual({
    thumb,
    full: thumb,
    original: viewer.replace("/view/", "/fullview/"),
  });
  const html =
    '<meta property="og:image" content="' +
    thumb +
    '"><img src="' +
    big +
    '"><a id="imga" href="' +
    signed +
    '"></a>';
  expect(findOriginalImage(viewer, html)).toBe(url);
  expect(
    findOriginalImage(viewer, '<img class="image" src="' + signed + '">')
  ).toBe(url);
  for (const other of [
    signed + "&amp;dl=1",
    signed.replace("i129.", "i128."),
    signed.replace("/18/", "/19/"),
    thumb,
  ]) {
    expect(
      findOriginalImage(viewer, '<img src="' + other + '">')
    ).toBeUndefined();
  }
});

it("resolves FastPic when a different image is used as the preview", () => {
  const base = "https://i129.fastpic.org/big/2026/1219/";
  const thumb = base + "16/dcc88a409bea5324b685534855bd5516.png";
  const name = "_a95d2fcb4dd800f17029fe9ac93054cf.png";
  const link = base + "cf/" + name;
  const viewer = "https://fastpic.org/fullview/129/2026/1219/" + name + ".html";
  expect(resolveImage(thumb, link)).toEqual({
    thumb,
    full: thumb,
    original: viewer,
  });
  expect(getViewerUrl(link.replace("/cf/", "/ac/"))).toBeUndefined();
  expect(
    getViewerUrl(link.replace("i129.fastpic.org", "evil.example"))
  ).toBeUndefined();
});

it("checks malformed metadata and rejects insecure image addresses", () => {
  expect(getViewerUrl("not a URL")).toBeUndefined();
  expect(
    findOriginalImage(
      "https://postimg.cc/abcdef",
      '<input id="direct" value="https://["><img id="image" src="file:///img.png">'
    )
  ).toBeUndefined();
  expect(
    readCatalog(
      Object.assign(document.createElement("div"), {
        innerHTML: '<h2>Все</h2><h3><a href="/%ff"></a></h3>',
      })
    ).extra[0].items[0].label
  ).toBe("/%ff");
  expect(readMediaReport("Video : HEVC").groups[0].fields[0]).toEqual([
    "Video",
    "HEVC",
  ]);
  for (const [name, type] of [
    ["Теннис. ATP", "sport"],
    ["Movie WEB-DL", "film"],
  ]) {
    document.body.innerHTML =
      '<table><tr><td>12 дек 25</td><td><a href="/torrent/3">' +
      name +
      '</a><a href="/download/3"></a></td><td>2 MB</td><td>2</td></tr></table>';
    expect(readReleaseRow(document.querySelector("tr")).type).toBe(type);
  }
});

it("reverses legacy interactions, preserves fallback actions and accessible spoilers", async () => {
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content"><a class="hidehead" onclick="">Test</a><div></div><fieldset><input id="category_id"></fieldset><h1>Минимальная длина</h1><div id="download"><a href="/download/1">File</a><a onclick="">Print</a></div><table id="details"><tr><td>Title</td><td><img src="broken"></td></tr><tr><td>Категория</td><td><a href="/kino">Кино</a></td></tr><tr><td>Дополнительно</td></tr><tr><td><span class="button" onclick="show()">Files</span></td><td id="displayfiles"></td></tr></table><table></table><div id="cem"><a href="/comment/1">Написать</a></div></div></div>';
  const p = await collectPage(),
    host = document.createElement("div"),
    img = document.querySelector("img");
  Object.defineProperty(img, "complete", { value: true });
  attachContent(p, host);
  expect(img.hasAttribute("data-broken")).toBe(true);
  const head = host.querySelector(".hidehead");
  head.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
  await Promise.resolve();
  expect(head.getAttribute("aria-expanded")).toBe("false");
  p.info.extras[0].invoke();
  const trigger = host.querySelector(".button");
  const clicked = vi.fn();
  trigger.addEventListener("click", clicked);
  trigger.removeAttribute("onclick");
  p.info.files.toggle();
  expect(clicked).toHaveBeenCalledOnce();
  expect(p.write).toContain("/comment/1");
  p.detach();
  expect(img.hasAttribute("data-broken")).toBe(false);
});

it.each([
  [
    "lostpix.com/thumbs/2026-11/14/abc.png",
    "lostpix.com/img/2026-11/14/abc.png",
  ],
  [
    "e.radikal.host/2026/12/16/SKRIN.th.jpg",
    "e.radikal.host/2026/12/16/SKRIN.jpg",
  ],
  ["i.ibb.co/example/art.md.webp", "i.ibb.co/example/art.webp"],
  [
    "other.example/thumbs/2026-11/14/abc.png",
    "other.example/thumbs/2026-11/14/abc.png",
  ],
])(
  "resolves poster or screenshot %s without rewriting other hosts",
  (src, result) => {
    expect(resolveImage("https://" + src).full).toBe("https://" + result);
  }
);

it("handles broken thumbnail addresses and unknown types", () => {
  expect(resolveImage("https://[")).toBeUndefined();
  expect(
    resolveImage(
      "https://i121.fastpic.org/thumb/2026/1001/ab/_01ab.jpeg",
      "https://fastpic.org/not-a-viewer"
    ).full
  ).toContain("/thumb/");
  document.body.innerHTML =
    '<table><tr><td>12 дек 25</td><td><a href="/torrent/3">Другое</a><a href="/download/3"></a></td><td>2 MB</td><td>2</td></tr></table>';
  expect(readReleaseRow(document.querySelector("tr")).type).toBe("other");
});

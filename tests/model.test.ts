// @vitest-environment jsdom
import { vi, it, expect, afterEach } from "vitest";
import { readRow, categories, collect } from "../data";
import { attachContent } from "../bridge";
import {
  buildURL,
  readOptions,
  queryError,
  fromDate,
  toDate,
  filterGroups,
  defaults,
  original,
  catalog,
} from "../model";
afterEach(() => document.body.replaceChildren());
it.each(categories)("category %i resolves to /%s", (id, slug, label) => {
  const { rows } = catalog(document.body);
  expect(rows.find((r) => r.id === id)).toMatchObject({
    label,
    href: "/" + slug,
  });
  expect(
    buildURL(readOptions({ path: "/browse/0/" + id + "/9/3", category: [id] })),
  ).toBe("/browse/0/" + id + "/9/3");
});
it("retains the page order and does not mutate rows", () => {
  const rows = [
    { name: "Кино 10", seeds: 0, type: "film" },
    { name: "Кино 2", seeds: 9, type: "film" },
    { name: "А", type: "book", seeds: 1 },
  ];
  const g = [{ rows }];
  expect(filterGroups(g, defaults, original)).toBe(g);
  expect(
    filterGroups(g, { text: " КИнО ", kind: "film", alive: true }, original)[0]
      .rows,
  ).toEqual([rows[1]]);
  expect(filterGroups(g, defaults, { key: "name", dir: 1 })[0].rows).toEqual([
    rows[2],
    rows[1],
    rows[0],
  ]);
  expect(filterGroups(g, defaults, { key: "seeds", dir: -1 })[0].rows).toEqual([
    rows[1],
    rows[2],
    rows[0],
  ]);
  expect(filterGroups(g, { ...defaults, text: "нет" }, original)).toEqual([]);
});
it("round trips options and safely encodes a query", () => {
  const v = readOptions({
    path: "/search/0/1/210/3/abc",
    category: [1],
    search: " abc /?& ",
  });
  expect(buildURL(v)).toBe("/search/0/1/210/3/abc%20%2F%3FAND");
  expect(queryError({ ...v, query: " юя " })).toContain("3");
});
it("validates leap days, partial dates, and reversed dates", () => {
  expect(toDate("29.02.2025")).toBeUndefined();
  expect(fromDate(toDate("29.02.2024"))).toBe("29.02.2024");
  const v = readOptions({ path: "/browse/0/0/1/4;31.12.2025;" });
  expect(buildURL(v)).toBe("/browse/0/0/1/4;31.12.2025;");
  expect(queryError({ ...v, end: toDate("01.02.2025") })).toBeTruthy();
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
  expect(readRow(row)).toMatchObject({
    type,
    year: "2025",
    comments: "3",
    time: Date.UTC(2025, 11, 12),
    bytes: 1.5 * 1024 ** 3,
    seeds: 8,
    leeches: 0,
  });
  row.cells[2].remove();
  expect(readRow(row).comments).toBe("");
  row.querySelector("a").remove();
  expect(readRow(row)).toBeNull();
});
it("keeps tag URLs, rejects cross-site links and derives missing names", () => {
  document.body.innerHTML =
    '<h2><a href="/kino">Кино</a></h2><h3>Жанр: <a href="/tag/1/Drama"></a><a href="https://invalid.example/">реклама</a></h3>';
  expect(catalog(document.body).rows[0].items).toEqual([
    { label: "Drama", group: "Жанр", href: "/tag/1/Drama" },
  ]);
});
it("skips foreign markup and reverses the bridge without cloning rich content", async () => {
  expect(await collect()).toBeUndefined();
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content"><div id="index"><table><tr><td><a href="/torrent/2">Unknown</a></td></tr></table></div><div id="bolder"><table><tr class="c_h"><td>Автор</td></tr><tr><td class="c_t"><b>Комментарий</b></td></tr></table></div></div></div>';
  const before = document.body.innerHTML,
    b = document.querySelector("b"),
    p = await collect();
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
  const p = await collect();
  attachContent(p, document.createElement("div"));
  expect(p.info.poster).toBe("https://example.org/poster.jpg");
  p.detach();
  expect(
    document.querySelector("#details img").hasAttribute("data-rm-hidden"),
  ).toBe(false);
});

import { parseStamp } from "../dates";
import { readReport } from "../report";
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
  expect(parseStamp(input)).toMatchObject({ label, iso });
});
it.each(["31.02.2026", "note", "23-11-2026 31:04:00"])(
  "preserves unknown date %s",
  (s) => expect(parseStamp(s)).toBeNull(),
);
it("retains the original values and sections of MediaInfo", () => {
  const report = readReport(
    "General<br />\nDuration   : 01:23:45<br /><br />Video<br />Width : 1 920 pixels<br />",
  );
  expect(report.groups).toEqual([
    { name: "General", fields: [["Duration", "01:23:45"]] },
    { name: "Video", fields: [["Width", "1 920 pixels"]] },
  ]);
});

import { resolveImage } from "../media";
it("recognizes original files, viewer pages and matching FastPic or ImageBan thumbnails", () => {
  const thumb = "https://i129.fastpic.org/thumb/2026/1107/ab/_01ab.jpeg";
  const url = "https://fastpic.org/view/129/2026/1107/_01ab.png.html";
  expect(resolveImage(thumb, url)).toEqual({
    thumb,
    original: url,
    full: "https://i129.fastpic.org/big/2026/1107/ab/_01ab.png",
  });
  expect(resolveImage(thumb, "https://img.example/t.png").full).toBe(
    "https://img.example/t.png",
  );
  expect(resolveImage(thumb, "https://img.example/t").full).toBe(thumb);
  expect(
    resolveImage("https://i1.imageban.ru/thumbs/2024.07.15/a.png").full,
  ).toBe("https://i1.imageban.ru/out/2024/07/15/a.png");
  expect(resolveImage("javascript:alert(0)")).toBeUndefined();
});
import { viewerAddress, findOriginal } from "../metadata";
import { compactProse, parseBody } from "../report";
it("trims empty lines around a list without losing intentional paragraphs", () => {
  const fragment = parseBody(
    "<br>  <br><br><li>A<br><li>B<br><br>Заключение<br><br>",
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
    findOriginal(
      source,
      '<meta property="og:image" content="https://i.postimg.cc/pdGM4KLX/Bezymannyj.png">',
    ),
  ).toBe("https://i.postimg.cc/pdGM4KLX/Bezymannyj.png");
  expect(
    findOriginal(
      source,
      '<meta property="og:image" content="https://i.postimg.cc/DWXNbJGt/small.png">',
    ),
  ).toBeUndefined();
  expect(
    findOriginal(
      source,
      '<meta property="og:image" content="https://invalid.example/photo.png">',
    ),
  ).toBeUndefined();
});
it("limits background lookups to known viewer URLs and validates the image identifier", () => {
  const id = "2bb2d30d4c3b65f4d646395b4c878e22";
  const source =
    "https://fastpic.org/fullview/129/2026/1107/_" + id + ".png.html";
  const target = "https://i129.fastpic.org/big/2026/1107/22/_" + id + ".png";
  expect(viewerAddress(source)).toBe(source);
  expect(findOriginal(source, '<img id="pic" src="' + target + '">')).toBe(
    target,
  );
  expect(findOriginal(source, "-")).toBeUndefined();
  expect(
    findOriginal(
      source,
      '<img id="pic" src="' + target.replace(id, "other") + '">',
    ),
  ).toBeUndefined();
  for (const path of [
    "https://postimg.cc.evil.tld/12345678",
    "https://postimg.cc:444/12345678",
    "https://fastpic.org/admin",
    "data:text/plain,abc",
  ])
    expect(viewerAddress(path)).toBeUndefined();
});

it("resolves signed FastPic originals from public fullview links without using thumbnails or download links", () => {
  const name = "_e7e0f2e98487a133f6ec5936c9e80118";
  const viewer = "https://fastpic.org/view/129/2026/1218/" + name + ".png.html";
  const thumb = "https://i129.fastpic.org/thumb/2026/1218/18/" + name + ".jpeg";
  const big = thumb.replace("/thumb/", "/big/").replace(".jpeg", ".png");
  const signed = big + "?md5=test&amp;expires=1900000000";
  const url = signed.replace("&amp;", "&");
  expect(viewerAddress(viewer)).toBe(viewer.replace("/view/", "/fullview/"));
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
  expect(findOriginal(viewer, html)).toBe(url);
  expect(findOriginal(viewer, '<img class="image" src="' + signed + '">')).toBe(
    url,
  );
  for (const other of [
    signed + "&amp;dl=1",
    signed.replace("i129.", "i128."),
    signed.replace("/18/", "/19/"),
    thumb,
  ]) {
    expect(findOriginal(viewer, '<img src="' + other + '">')).toBeUndefined();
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
  expect(viewerAddress(link.replace("/cf/", "/ac/"))).toBeUndefined();
  expect(
    viewerAddress(link.replace("i129.fastpic.org", "evil.example")),
  ).toBeUndefined();
});
it("checks malformed metadata and rejects insecure image addresses", () => {
  expect(viewerAddress("not a URL")).toBeUndefined();
  expect(
    findOriginal(
      "https://postimg.cc/abcdef",
      '<input id="direct" value="https://["><img id="image" src="file:///img.png">',
    ),
  ).toBeUndefined();
  expect(
    catalog(
      Object.assign(document.createElement("div"), {
        innerHTML: '<h2>Все</h2><h3><a href="/%ff"></a></h3>',
      }),
    ).extra[0].items[0].label,
  ).toBe("/%ff");
  expect(readReport("Video : HEVC").groups[0].fields[0]).toEqual([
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
    expect(readRow(document.querySelector("tr")).type).toBe(type);
  }
});
it("reverses legacy interactions, preserves fallback actions and accessible spoilers", async () => {
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content"><a class="hidehead" onclick="">Test</a><div></div><fieldset><input id="category_id"></fieldset><h1>Минимальная длина</h1><div id="download"><a href="/download/1">File</a><a onclick="">Print</a></div><table id="details"><tr><td>Title</td><td><img src="broken"></td></tr><tr><td>Категория</td><td><a href="/kino">Кино</a></td></tr><tr><td>Дополнительно</td></tr><tr><td><span class="button" onclick="show()">Files</span></td><td id="displayfiles"></td></tr></table><table></table><div id="cem"><a href="/comment/1">Написать</a></div></div></div>';
  const p = await collect(),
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
  },
);
it("handles broken thumbnail addresses and unknown types", () => {
  expect(resolveImage("https://[")).toBeUndefined();
  expect(
    resolveImage(
      "https://i121.fastpic.org/thumb/2026/1001/ab/_01ab.jpeg",
      "https://fastpic.org/not-a-viewer",
    ).full,
  ).toContain("/thumb/");
  document.body.innerHTML =
    '<table><tr><td>12 дек 25</td><td><a href="/torrent/3">Другое</a><a href="/download/3"></a></td><td>2 MB</td><td>2</td></tr></table>';
  expect(readRow(document.querySelector("tr")).type).toBe("other");
});

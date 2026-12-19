import { parseStamp } from "./dates";
import {
  Film,
  Tv,
  Music2,
  Gamepad2,
  BookOpen,
  Boxes,
  Trophy,
  Clapperboard,
  Sparkles,
  MonitorPlay,
  Folder,
  Globe2,
  Coffee,
  Smile,
  Telescope,
} from "lucide-react";

export type Category = [number, string, string, keyof typeof types];
export const categories: Category[] = [
  [1, "kino", "Зарубежные фильмы", "film"],
  [5, "nashe_kino", "Наши фильмы", "film"],
  [12, "nauchno_popularnoe", "Научно-популярные", "docs"],
  [4, "seriali", "Зарубежные сериалы", "series"],
  [16, "nashi_seriali", "Наши сериалы", "series"],
  [6, "tv", "Телевидение", "tv"],
  [7, "multiki", "Мультфильмы", "cartoon"],
  [10, "anime", "Аниме", "anime"],
  [2, "audio", "Музыка", "audio"],
  [8, "games", "Игры", "game"],
  [9, "soft", "Софт", "soft"],
  [11, "knigi", "Книги", "book"],
  [13, "sport", "Спорт и здоровье", "sport"],
  [15, "jumor", "Юмор", "fun"],
  [14, "byt", "Дом и быт", "home"],
  [17, "inostrannoe", "Иностранные релизы", "foreign"],
  [3, "other", "Другое", "other"],
];
export const types = {
  film: [Film, "Фильмы", "blue"],
  series: [Tv, "Сериалы", "violet"],
  tv: [MonitorPlay, "Телевидение", "indigo"],
  audio: [Music2, "Музыка", "pink"],
  game: [Gamepad2, "Игры", "green"],
  book: [BookOpen, "Книги", "amber"],
  soft: [Boxes, "Софт", "cyan"],
  sport: [Trophy, "Спорт", "amber"],
  cartoon: [Clapperboard, "Мультфильмы", "amber"],
  anime: [Sparkles, "Аниме", "pink"],
  docs: [Telescope, "Научно-популярные", "cyan"],
  home: [Coffee, "Дом и быт", "amber"],
  fun: [Smile, "Юмор", "green"],
  foreign: [Globe2, "Иностранные релизы", "blue"],
  other: [Folder, "Другое", "neutral"],
} as const;
const txt = (node: Node) => node?.textContent.replace(/\s+/g, " ").trim() || "";
const catOf = (href: string) =>
  categories.find(([, slug]) => href === "/" + slug);
function describe(name: string, known?: keyof typeof types) {
  const quality = name.match(
    /\b(?:2160|1080|720|576|480)[piр](?![a-z])|\b(?:4K|8K)\b/i,
  )?.[0];
  const format = name.match(
    /\b(?:WEB[- ]?DL(?:Rip)?|WEBRip|BDRip|BDRemux|Blu-?ray|DVD(?:Rip)?|HDTV(?:Rip)?|TVRip|HDRip|UHD|MP3|FLAC|AAC|APE|OGG|M4[AB]|WAV|PDF|EPUB|FB2|DJVU|MOBI|RTF|RePack|Portable|PC|Android|MacOS|Windows|Linux|APK|PS[345])\b/i,
  )?.[0];
  const year = name.match(/\(((?:19|20)\d{2}(?:[-–]\d{4})?)\)/);
  let type = known;
  if (!type) {
    if (
      /\b(?:FB2|PDF|EPUB|RTF|DJVU|MOBI)\b|аудиокниг|читает |книг[аи ]/i.test(
        name,
      )
    )
      type = "book";
    else if (
      /футбол|теннис|хоккей|рестлинг|\b(?:UFC|NBA|NHL|WWE)\b/i.test(name)
    )
      type = "sport";
    else if (/\b(?:MP3|FLAC|AAC|WAV|APE|OGG|M4A)\b/i.test(name) && !quality)
      type = "audio";
    else if (/\b(?:PC|DLCs?|GOG|PS[345]|XBOX|Nintendo)\b/i.test(name))
      type = "game";
    else if (
      /\b(?:windows|android|linux|macos|apk|x64|x86|portable)\b/i.test(name)
    )
      type = "soft";
    else if (
      /\b(?:S\d{1,3}(?:E\d+)?|\d{1,2}[xх]\d+)|\[\d{1,3}[-–]\d{1,3}|сезон/i.test(
        name,
      )
    )
      type = "series";
    else if (format || quality) type = "film";
    else type = "other";
  }
  let title = name,
    detail = "";
  if (year?.index > 0) {
    title = name.slice(0, year.index).trim();
    detail = name.slice(year.index + year[0].length).trim();
  }
  const badges: string[] = [];
  if (year && detail) {
    for (const tag of [format, quality])
      if (tag && detail.includes(tag)) {
        badges.push(tag);
        detail = detail.replace(tag, "");
      }
    detail = detail.replace(/^[\s|,.-]+/, "").replace(/\s+/g, " ");
  }
  return { type, title, year: year?.[1], badges, detail };
}
export function readRow(row: HTMLTableRowElement, known?: keyof typeof types) {
  const cells = Array.from(row.cells);
  const link = row.querySelector<HTMLAnchorElement>('a[href*="/torrent/"]');
  const download = row.querySelector<HTMLAnchorElement>(
    'a.downgif,a[href*="/download/"]',
  );
  const magnet = row.querySelector<HTMLAnchorElement>('a[href^="magnet:"]');
  const size = txt(cells.at(-2)),
    date = txt(cells[0]),
    name = txt(link);
  if (!link || !name || cells.length < 4 || (!download && !magnet)) return null;
  const unit = size.match(/[kmgt]b/i)?.[0].toLowerCase();
  return {
    name,
    ...describe(name, known),
    url: link.href,
    download: download?.href,
    magnet: magnet?.href,
    comments: cells.length === 5 ? txt(cells[2]) : "",
    date,
    time: parseStamp(date)?.time || 0,
    size,
    bytes:
      parseFloat(size.replace(",", ".")) *
      1024 ** ["b", "kb", "mb", "gb", "tb"].indexOf(unit),
    seeds: parseInt(txt(row.querySelector(".green")), 10) || 0,
    leeches: parseInt(txt(row.querySelector(".red")), 10) || 0,
  };
}

export type ReleaseRow = NonNullable<ReturnType<typeof readRow>>;
export type CommentEntry = {
  id?: string;
  title: string;
  href?: string;
  author: string;
  authorURL?: string;
  date: string;
  rating: string;
  extras?: string;
  body: string;
};
export type GuideGroup = {
  title: string;
  links: { title: string; href: string }[];
};
export type Details = {
  download?: string;
  file: string;
  magnet?: string;
  description: string;
  extras: {
    label: string;
    search?: boolean;
    href?: string;
    invoke?: () => void;
  }[];
  fields: {
    label: string;
    slot: string;
    display?: string;
    interactive?: boolean;
    bookmark?: string;
  }[];
  related: ReleaseRow[];
  relatedTitle?: string;
  guide?: GuideGroup[];
  poster?: string;
  posterLink?: string;
  leading?: string;
  files?: { label: string; path?: string; toggle?: () => void; slot?: string };
  size?: string;
  category?: { label: string; href?: string };
};
export type TrackerPage = Awaited<ReturnType<typeof readPage>> & {
  detach?: () => void;
  empty?: boolean;
  catalog?: ReturnType<typeof import("./model").catalog>;
  auth?: { action: string; method: string }[];
  contact?: string[];
  info?: Details;
  messages?: CommentEntry[];
  write?: string;
  chat?: string;
};
export function collect(): Promise<TrackerPage | undefined> {
  return readPage();
}
export async function yieldToBrowser() {
  const scheduler = (
    globalThis as typeof globalThis & {
      scheduler?: { yield?: () => Promise<void> };
    }
  ).scheduler;
  if (scheduler?.yield) await scheduler.yield();
  else await new Promise<void>((resolve) => setTimeout(resolve, 0));
}
async function readPage() {
  const path = location.pathname.replace(/\/$/, "") || "/";
  const content = document.querySelector("#ws #content");
  if (!content || !document.querySelector('#menu a[href="/top"]')) return;
  const index = content.querySelector(":scope > #index");
  const search =
    content.querySelector<HTMLInputElement>("#inputtext_id")?.value;
  const filter = content.querySelector("#category_id")?.closest("fieldset");
  const category =
    catOf(path) ||
    categories.find((c) => c[0] === Number(path.match(/^\/tag\/(\d+)/)?.[1])) ||
    categories.find(
      (c) =>
        c[0] === Number(path.match(/^\/(?:browse|search)\/\d+\/(\d+)/)?.[1]),
    );
  const home = path === "/" || path === "/index.php";
  let title = home
    ? "Новые раздачи"
    : path === "/top"
      ? "Топ раздач"
      : path === "/latest_comments"
        ? "Комментарии"
        : category?.[2] || document.title.split(" :: ").at(-1);
  if (search) title = "Поиск «" + search + "»";
  const tables = [
    ...(index?.querySelectorAll<HTMLTableElement>(":scope > table") || []),
  ];
  const groups: { label: string; href: string; rows: ReleaseRow[] }[] = [];
  let deadline = performance.now() + 12;
  for (const t of tables) {
    const h = t.previousElementSibling?.matches("h2")
      ? t.previousElementSibling
      : null;
    const href = h?.querySelector("a")?.getAttribute("href");
    const groupCat = catOf(href);
    const rows: ReleaseRow[] = [];
    for (const row of Array.from(t.rows)) {
      if (!row.querySelector('a[href*="/torrent/"]')) continue;
      rows.push(readRow(row, groupCat?.[3] || category?.[3]));
      if (performance.now() >= deadline) {
        await yieldToBrowser();
        deadline = performance.now() + 12;
      }
    }
    groups.push({ label: groupCat?.[2] || txt(h), href, rows });
  }
  // Unknown table formats must keep the original markup.
  if (groups.some((g) => !g.rows.length || g.rows.some((r) => !r)))
    groups.length = 0;
  const mode = index
    ?.querySelector('a[href*="setdefault"]')
    ?.getAttribute("href");
  const news = [
    ...document.querySelectorAll<HTMLAnchorElement>(
      "#news_table .news_title a",
    ),
  ].map((a) => ({
    url: a.href,
    title: txt(a),
    date: txt(a.closest("tr").cells[0]),
  }));
  const pager = content.querySelector(
    'p[align="center"]:has(a[href*="/browse/"])',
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

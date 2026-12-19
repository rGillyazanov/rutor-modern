import type { Details, TrackerPage, GuideGroup, CommentEntry } from "./data";
import { readRow } from "./data";
import { catalog } from "./model";
const text = (n: Node) => n?.textContent?.trim().replace(/\s+/g, " ") || "";
const ref = (a: Element) =>
  a instanceof HTMLAnchorElement && /^(https?:|magnet:)/.test(a.protocol)
    ? a.href
    : null;
// Keep site-owned rich text and event handlers in the light DOM. Each change has an inverse.
export function attachContent(page: TrackerPage, host: HTMLElement) {
  const { content, index, path } = page;
  const undo: Array<() => void> = [],
    controller = new AbortController();
  const signal = controller.signal;
  const attr = (el: Element, name: string, value = "") => {
    if (!el) return;
    const old = el.getAttribute(name);
    el.setAttribute(name, value);
    undo.push(() =>
      old === null ? el.removeAttribute(name) : el.setAttribute(name, old),
    );
  };
  const hide = (el: Element) => attr(el, "data-rm-hidden");
  const broken = (el: EventTarget) => {
    if (
      el instanceof HTMLImageElement &&
      el.complete &&
      !el.naturalWidth &&
      !el.alt
    ) {
      el.setAttribute("data-broken", "");
      undo.push(() => el.removeAttribute("data-broken"));
    }
  };
  host.addEventListener("error", (e) => broken(e.target), {
    capture: true,
    signal,
  });
  const move = (el: Element, slot: string, contents = false, kind = "") => {
    if (!el) return;
    if (contents) {
      const wrap = document.createElement("div");
      wrap.className = "typeset rm-prose " + kind;
      wrap.slot = slot;
      wrap.append(...el.childNodes);
      wrap.querySelectorAll("img[src]").forEach(broken);
      host.append(wrap);
      undo.push(() => {
        el.append(...wrap.childNodes);
        wrap.remove();
      });
    } else {
      const mark = document.createComment("rutor-modern");
      el.replaceWith(mark);
      attr(el, "slot", slot);
      host.append(el);
      undo.push(() => mark.replaceWith(el));
    }
    return slot;
  };
  page.detach = () => {
    controller.abort();
    undo.reverse().forEach((fn) => {
      fn();
    });
  };
  for (const s of content.querySelectorAll<HTMLElement>(
    ".hidehead[onclick],.fake_link[onclick],span.button[onclick]",
  )) {
    attr(s, "tabindex", "0");
    attr(s, "role", "button");
    if (s.classList.contains("hidehead")) {
      attr(
        s,
        "aria-expanded",
        (s.nextElementSibling as HTMLElement)?.style.display === "block"
          ? "true"
          : "false",
      );
      s.addEventListener(
        "click",
        () =>
          queueMicrotask(() => {
            if (!signal.aborted)
              s.setAttribute(
                "aria-expanded",
                String(
                  (s.nextElementSibling as HTMLElement)?.style.display ===
                    "block",
                ),
              );
          }),
        { signal },
      );
    }
    s.addEventListener(
      "keydown",
      (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          s.click();
        }
      },
      { signal },
    );
  }
  if (page.filter) {
    hide(page.filter);
    const hint = page.filter.nextElementSibling;
    if (hint?.matches("h1") && text(hint).includes("Минимальная длина"))
      hide(hint);
    page.empty =
      !!index &&
      !index.querySelector('a[href*="/torrent/"]') &&
      page.groups.length === 0;
    if (page.empty) hide(index);
  }
  if (page.groups.length) {
    index.querySelectorAll(":scope>table,:scope>h2").forEach(hide);
    if (page.pager && index.nextElementSibling?.matches("p")) hide(page.pager);
  }
  if (path === "/categories") {
    page.catalog = catalog(content);
    if (
      page.catalog.extra.length ||
      page.catalog.rows.some((r) => r.items.length)
    )
      content.querySelectorAll(":scope>h2,:scope>h3").forEach(hide);
  }
  const login = content.querySelector(
    ':scope>table:has(form[action*="users.php?login"])',
  );
  if (
    login &&
    login.querySelectorAll("form").length === 3 &&
    !login.querySelector("input[type=hidden],input[name*=captcha]")
  ) {
    page.auth = [...login.querySelectorAll("form")].map((f) => ({
      action: f.getAttribute("action"),
      method: f.method,
    }));
    if (
      new Set(page.auth.map((f) => f.action.split("?")[1])).size === 3 &&
      page.auth.every(
        (f) =>
          f.method === "post" &&
          /^\/?users\.php\?(login|register|recover1)$/.test(f.action),
      )
    )
      hide(login);
    else page.auth = null;
  }
  const contact = content.querySelector('form[action="/advertise.php"]');
  if (
    contact &&
    contact.querySelectorAll("input,textarea,select").length === 4
  ) {
    page.contact = Array.from(contact.querySelectorAll("p")).map(text);
    hide(contact);
    if (contact.previousElementSibling?.matches("b"))
      hide(contact.previousElementSibling);
  }
  const details = content.querySelector<HTMLTableElement>("#details");
  const download = content.querySelector("#download");
  const canAdapt = details?.rows[0]?.cells.length === 2 && download;
  if (canAdapt) {
    const links = Array.from(download.querySelectorAll("a"));
    const main = links.find((a) => a.href.includes("/download/"));
    const magnet = links.find((a) => a.protocol === "magnet:");
    if (main || magnet) {
      const info: Details = {
        download: ref(main),
        file: text(main),
        magnet: ref(magnet),
        extras: [],
        fields: [],
        related: [],
        description: "description",
      };
      const rows = [...details.rows];
      const first = rows.shift();
      for (const a of links.filter((a) => a !== main && a !== magnet)) {
        if (/addEngine\(/.test(a.getAttribute("onclick") || "")) {
          info.extras.push({ label: "Поиск из адресной строки", search: true });
          continue;
        }
        if (a.hasAttribute("onclick"))
          info.extras.push({ label: text(a), invoke: () => a.click() });
        else if (ref(a)) info.extras.push({ label: text(a), href: a.href });
      }
      const desc = first.cells[1];
      if (/^\/torrent\/145012(?:\/|$)/.test(path)) {
        const guide: GuideGroup[] = [];
        for (const el of desc.querySelectorAll(
          'img[src*="information.gif"],a[href]',
        )) {
          if (el.localName === "img") {
            const label = text(el.nextElementSibling).replace(/:$/, "");
            guide.push({ title: label.split(" и всё что")[0], links: [] });
          } else if (
            el instanceof HTMLAnchorElement &&
            guide.length &&
            ref(el)
          ) {
            guide.at(-1).links.push({
              title: text(el),
              href:
                el.hostname === "rutor.info"
                  ? el.pathname + el.search + el.hash
                  : el.href,
            });
          }
        }
        if (
          guide.length === 3 &&
          guide.every((g) => g.title && g.links.length) &&
          guide.flatMap((g) => g.links).length ===
            desc.querySelectorAll("a[href]").length
        )
          info.guide = guide;
      }
      const firstMedia = desc.querySelector(":scope > :not(br)");
      const leadingImage = firstMedia?.matches("a,center")
        ? firstMedia.querySelector("img[src]")
        : firstMedia;
      const poster =
        desc.querySelector('img[style*="float"][src]') ||
        (leadingImage?.matches("img[src]:not([width]):not([height])") &&
        /год выпуска|оригинальное название|режисс[её]р|исполнитель|жанр/i.test(
          text(desc).slice(0, 480),
        )
          ? leadingImage
          : null);
      if (
        poster instanceof HTMLImageElement &&
        !poster.closest(".hidebody,.hidewrap") &&
        /^https?:/.test(poster.src)
      ) {
        info.poster = poster.src;
        info.posterLink = ref(poster.closest("a"));
        hide(poster.closest("a") || poster);
      }
      if (text(first.cells[0]) || first.cells[0].querySelector("img"))
        info.leading = move(first.cells[0], "leading", true);
      move(desc, "description", true, "rm-description");
      for (const row of rows) {
        const label = text(row.cells[0]);
        const value = row.cells[1];
        const table = row.querySelector<HTMLTableElement>(
          "#index fieldset table",
        );
        if (table) {
          const src = Array.from(table.rows).filter((r) =>
            r.querySelector('a[href*="/torrent/"]'),
          );
          const parsed = src.map((r) => readRow(r));
          if (parsed.length && parsed.every(Boolean)) {
            info.related = parsed;
            info.relatedTitle =
              text(row.querySelector("legend")) || "Связанные раздачи";
            continue;
          }
        }
        const files = row.querySelector("#displayfiles");
        if (files) {
          const trigger = row.querySelector<HTMLElement>(".button[onclick]");
          if (trigger) {
            const path = trigger
              .getAttribute("onclick")
              .match(/['"](\/descriptions\/\d+\.files)['"]/)?.[1];
            info.files = path
              ? { label, path }
              : {
                  label,
                  toggle: () => trigger.click(),
                  slot: move(files, "files"),
                };
            continue;
          }
        }
        if (!value) {
          info.fields.push({
            label: "",
            slot: move(row.cells[0], "extra" + info.fields.length, true),
          });
          continue;
        }
        const display = text(value);
        if (label === "Размер") info.size = display.split(" (")[0];
        if (label === "Категория")
          info.category = {
            label: display,
            href: ref(value.querySelector("a")),
          };
        const bookmark = value
          .querySelector('[onclick*="add_bookmark"]')
          ?.getAttribute("onclick")
          .match(/,\s*(\d+)\s*\)/)?.[1];
        const interactive = !!value.querySelector(
          "a,button,input,[onclick],select",
        );
        info.fields.push({
          label,
          display,
          interactive,
          bookmark,
          slot: move(value, "detail" + info.fields.length, true, "rm-value"),
        });
      }
      page.info = info;
      hide(download);
      hide(details);
      const gap = download.nextElementSibling;
      if (
        gap?.matches("table") &&
        !text(gap) &&
        !gap.querySelector("a,img,iframe")
      )
        hide(gap);
    }
  }
  const cem = content.querySelector("#cem");
  const commentTable =
    content.querySelector<HTMLTableElement>("#bolder>table") ||
    content.querySelector<HTMLTableElement>(":scope>table:has(tr.c_h)");
  if (commentTable || cem) {
    const messages: CommentEntry[] = [];
    for (const row of Array.from(commentTable?.rows || []).filter((r) =>
      r.classList.contains("c_h"),
    )) {
      const body = row.nextElementSibling?.querySelector(".c_t");
      if (!body) continue;
      const title = row.previousElementSibling?.querySelector(
        'a[href*="/torrent/"]',
      );
      const id = row.querySelector("[id^=c_]")?.id;
      const author = text(row.cells[0]);
      const i = messages.length;
      messages.push({
        id,
        title: text(title),
        href: ref(title),
        author,
        authorURL: ref(row.cells[0]?.querySelector("a")),
        date: text(row.cells[1]),
        rating: text(row.cells[2]),
        extras:
          row.cells[3] && move(row.cells[3], "actions" + i, true, "rm-actions"),
        body: move(body, "body" + i, true, "rm-message"),
      });
    }
    page.messages = messages;
    if (messages.length) hide(commentTable);
    if (cem?.querySelector('a[href*="/comment/"]')) {
      page.write = ref(cem.querySelector("a"));
      hide(cem);
    }
  }
  if (page.info || page.messages)
    content.querySelectorAll(":scope>br").forEach(hide);
  if (path === "/jabber.php") {
    const frame = content.querySelector("iframe");
    page.chat = frame?.src;
    if (location.protocol === "https:" && page.chat?.startsWith("http:"))
      hide(frame);
  }
  move(document.getElementById("ws"), "site");
}

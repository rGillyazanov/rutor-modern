import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  memo,
} from "react";
import { createRoot } from "react-dom/client";
import { Button } from "./button";
import { Badge } from "./badge";
import { Input } from "./input";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "./table";
import { collect, categories, types } from "./data";
import tw from "./tw-out.css";
import css from "./ui.css";
import logo from "./logo.svg";
import {
  House,
  Flame,
  Layers,
  MessagesSquare,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Ellipsis,
  Settings,
  CircleHelp,
  Moon,
  Sun,
  LogIn,
  LogOut,
  UserRound,
  Plus,
  Menu,
  Bell,
  Search,
  SlidersHorizontal,
  X,
  Magnet,
  Download,
  ArrowUp,
  ArrowDown,
  List,
  LayoutGrid,
  MessageSquare,
  Clock3,
  ListFilter,
  ExternalLink,
  MessageCircle,
  ArrowUpToLine,
} from "lucide-react";
const popup = location.protocol === "chrome-extension:";
const doc = document.documentElement;
const initial = {
  enabled: true,
  theme: "light",
  compact: false,
  view: "list",
  readNews: "",
};
let prefs = { ...initial };
let page, root, host, marker, viewport, oldLang;
const save = (patch) => chrome.storage.local.set(patch);
const logoURL = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logo);
const Brand = () => (
  <a
    className="brand"
    href={popup ? "https://rutor.info/" : "/"}
    target={popup ? "_blank" : undefined}
  >
    <img alt="" width="36" height="36" src={logoURL} />
    Rutor{popup && <small>Modern</small>}
  </a>
);
function IconBtn({ label, children, ...rest }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={label}
      aria-label={label}
      {...rest}
    >
      {children}
    </Button>
  );
}
function Switch({ label, checked, change }) {
  return (
    <label className="option">
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => change(e.target.checked)}
      />
    </label>
  );
}
function Options({ p }) {
  return (
    <div className="options">
      {popup && (
        <Switch
          label="Новое оформление"
          checked={p.enabled}
          change={(enabled) => save({ enabled })}
        />
      )}
      <Switch
        label="Тёмная тема"
        checked={p.theme === "dark"}
        change={(v) => save({ theme: v ? "dark" : "light" })}
      />
      <Switch
        label="Компактные строки"
        checked={p.compact}
        change={(compact) => save({ compact })}
      />
      {popup ? (
        <a
          className="wide"
          href="https://rutor.info/"
          target="_blank"
          rel="noopener"
        >
          Открыть Rutor <ExternalLink />
        </a>
      ) : (
        <p>
          Вернуть исходное оформление можно через значок расширения в Chrome.
        </p>
      )}
    </div>
  );
}
function Modal({ title, close, children, drawer = false }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = ref.current;
    host.setAttribute("data-modal", "");
    d.showModal();
    return () => {
      d.close();
      host.removeAttribute("data-modal");
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={drawer ? "drawer" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogbody">
        <div className="dialogtitle">
          <h2>{drawer ? <Brand /> : title}</h2>
          <IconBtn label="Закрыть" onClick={close}>
            <X />
          </IconBtn>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Rail({ open }) {
  const { path, category } = page;
  const current = (yes) => (yes ? "page" : undefined);
  const [more, setMore] = useState(categories.slice(12).includes(category));
  const item = ([id, slug, label, kind], sub = false) => {
    const I = types[kind][0];
    return (
      <a
        key={id}
        href={"/" + slug}
        aria-current={current(category?.[0] === id)}
      >
        {!sub && <I />}
        {label}
      </a>
    );
  };
  return (
    <nav aria-label="Разделы сайта">
      <div className="navscroll">
        <div className="links">
          <a href="/" aria-current={current(page.home)}>
            <House />
            Главная
          </a>
          <a href="/top" aria-current={current(path === "/top")}>
            <Flame />
            Топ раздач
          </a>
          <a
            href="/browse/"
            aria-current={current(path.startsWith("/browse") && !category)}
          >
            <Layers />
            Все раздачи
          </a>
          <a
            href="/latest_comments"
            aria-current={current(path === "/latest_comments")}
          >
            <MessagesSquare />
            Комментарии
          </a>
          <a className="draweronly" href="/search/">
            <Search />
            Расширенный поиск
          </a>
          <a className="draweronly" href="/upload.php">
            <Plus />
            Залить раздачу
          </a>
          {!!page.news.length && (
            <button
              className="draweronly"
              onClick={() => {
                open("news");
                save({ readNews: page.news[0].url });
              }}
            >
              <Bell />
              Новости трекера
            </button>
          )}
        </div>
        <div className="navlabel">
          <a href="/categories" aria-current={current(path === "/categories")}>
            Категории <ChevronRight />
          </a>
        </div>
        <div className="links">
          {[
            ["film", 0, 3],
            ["series", 3, 5],
          ].map(([k, a, b]) => {
            const I = types[k][0],
              list = categories.slice(a, b);
            return (
              <details key={k} open={list.includes(category) || undefined}>
                <summary>
                  <I />
                  {types[k][1]}
                  <ChevronDown />
                </summary>
                <div className="sub">{list.map((c) => item(c, true))}</div>
              </details>
            );
          })}
          {[8, 9, 10, 11, 6, 7, 5].map((i) => item(categories[i]))}
          <button aria-expanded={more} onClick={() => setMore(!more)}>
            <Ellipsis />
            {more ? "Свернуть" : "Ещё"}
            {more ? <ChevronUp /> : <ChevronDown />}
          </button>
          {more && categories.slice(12).map((c) => item(c))}
        </div>
      </div>
      <div className="links foot">
        <a href="/jabber.php">
          <MessageCircle />
          Чат
        </a>
        <a href="/torrent/145012">
          <CircleHelp />
          Помощь
        </a>
        <button onClick={() => open("settings")}>
          <Settings />
          Настройки
        </button>
      </div>
    </nav>
  );
}
function Header({ p, open, account }) {
  const input = useRef();
  const [value, setValue] = useState(page.search || "");
  useEffect(() => {
    function key(e) {
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.defaultPrevented &&
        !host.shadowRoot.querySelector("dialog[open]")
      ) {
        const node = e.composedPath()[0];
        if (node.isContentEditable || node.matches("input, textarea, select"))
          return;
        e.preventDefault();
        input.current.focus();
        input.current.select();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  const dark = p.theme === "dark";
  return (
    <header>
      <div className="headerin">
        <IconBtn
          label="Открыть меню"
          className="mobile"
          onClick={() => open("menu")}
        >
          <Menu />
        </IconBtn>
        <form
          role="search"
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = value.trim();
            if (q.length >= 3)
              location.assign("/search/" + encodeURIComponent(q));
            else {
              input.current.setCustomValidity("Введите не менее трёх символов");
              input.current.reportValidity();
            }
          }}
        >
          <IconBtn type="submit" label="Найти">
            <Search />
          </IconBtn>
          <Input
            type="search"
            ref={input}
            aria-label="Поиск раздач"
            value={value}
            onChange={(e) => {
              e.target.setCustomValidity("");
              setValue(e.target.value);
            }}
            placeholder="Поиск раздач…"
          />
          {!value && <kbd>/</kbd>}
          <a
            className="adv"
            title="Расширенный поиск"
            aria-label="Расширенный поиск"
            href="/search/"
          >
            <SlidersHorizontal />
          </a>
        </form>
        <div className="tools">
          <a className="upload" href="/upload.php" title="Залить раздачу">
            <Plus />
            Залить
          </a>
          <IconBtn
            label={dark ? "Включить светлую тему" : "Включить тёмную тему"}
            onClick={() => save({ theme: dark ? "light" : "dark" })}
          >
            {dark ? <Sun /> : <Moon />}
          </IconBtn>
          {page.news.length > 0 && (
            <IconBtn
              label="Новости трекера"
              className={
                "bell " + (p.readNews !== page.news[0].url ? "unread" : "")
              }
              onClick={() => {
                open("news");
                save({ readNews: page.news[0].url });
              }}
            >
              <Bell />
            </IconBtn>
          )}
          <div className="vline" />
          <Button asChild className="signin">
            <a
              href={account ? "/profile.php" : "/users.php"}
              aria-label={account ? "Профиль" : "Войти"}
            >
              {account ? <UserRound /> : <LogIn />}
              <span>{account ? "Профиль" : "Войти"}</span>
            </a>
          </Button>
          {account && (
            <a href="/users.php?logout" aria-label="Выйти" title="Выйти">
              <LogOut />
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
const sortOptions = {
  time: "По дате",
  bytes: "По размеру",
  seeds: "По сидам",
  leeches: "По личам",
  name: "По названию",
};
const Entry = memo(function Entry({ r }) {
  const [Icon, label, color] = types[r.type];
  return (
    <TableRow>
      <TableCell className="namecell">
        <div className="identity">
          <span className={"tile " + color}>
            <Icon />
          </span>
          <div className="text">
            <a
              className="entrytitle"
              href={r.url}
              title={r.name}
              aria-label={r.name}
            >
              {r.title}
            </a>
            <div className="meta">
              <span>{label}</span>
              {r.year && (
                <>
                  <i />
                  {r.year}
                </>
              )}
              {r.badges.map((b) => (
                <Badge key={b} variant="secondary">
                  {b}
                </Badge>
              ))}
              {r.detail && <span className="extra">{r.detail}</span>}
              {r.comments && (
                <span className="comments" title="Комментарии">
                  <MessageSquare />
                  {r.comments}
                </span>
              )}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="bytes">{r.size}</TableCell>
      <TableCell className="seeds" aria-label={"Сиды " + r.seeds}>
        <span>
          <ArrowUp />
          {r.seeds}
        </span>
      </TableCell>
      <TableCell className="leeches" aria-label={"Личи " + r.leeches}>
        <span>
          <ArrowDown />
          {r.leeches}
        </span>
      </TableCell>
      <TableCell className="time">{r.date.toLowerCase()}</TableCell>
      <TableCell className="actions">
        <div>
          {r.magnet && (
            <a
              href={r.magnet}
              className="mag"
              aria-label={"Открыть magnet-ссылку «" + r.title + "»"}
              title="Открыть magnet-ссылку"
            >
              <Magnet />
            </a>
          )}
          {r.download && (
            <a
              href={r.download}
              className="dl"
              aria-label={"Скачать торрент «" + r.title + "»"}
              title="Скачать торрент"
            >
              <Download />
            </a>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
});
function Results({ p, groups, sort, setSort }) {
  function column(k, name) {
    const active = sort.key === k;
    return (
      <TableHead
        className={k}
        scope="col"
        aria-sort={
          active ? (sort.dir > 0 ? "ascending" : "descending") : undefined
        }
      >
        <button
          onClick={() =>
            setSort({ key: k, dir: active ? -sort.dir : k === "name" ? 1 : -1 })
          }
        >
          {name}
          {active && (sort.dir > 0 ? <ArrowUp /> : <ArrowDown />)}
        </button>
      </TableHead>
    );
  }
  return (
    <div className={"results " + p.view + (p.compact ? " compact" : "")}>
      {groups.map((g, i) => (
        <section key={i}>
          {page.groups.length > 1 && g.label && (
            <h2>
              {g.href ? (
                <a href={g.href}>
                  {g.label}
                  <ChevronRight />
                </a>
              ) : (
                g.label
              )}
            </h2>
          )}
          <Table aria-label={g.label || page.title}>
            <TableHeader>
              <TableRow>
                {column("name", "Название")}
                {column("bytes", "Размер")}
                {column("seeds", "Сиды")}
                {column("leeches", "Личи")}
                {column("time", "Дата")}
                <TableHead className="actions">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {g.rows.map((r) => (
                <Entry key={r.url} r={r} />
              ))}
            </TableBody>
          </Table>
        </section>
      ))}
    </div>
  );
}
const defaultFilter = { kind: "", alive: false };
const defaultSort = { key: "", dir: -1 };
function Main({ p }) {
  const [filter, setFilter] = useState(defaultFilter),
    [sort, setSort] = useState(defaultSort),
    [show, setShow] = useState(false);
  const { title, groups, home, filter: advanced, mode } = page;
  const kinds = useMemo(
    () => [...new Set(groups.flatMap((g) => g.rows.map((r) => r.type)))],
    [],
  );
  const shown = useMemo(
    () =>
      groups
        .map((g) => {
          const rows = g.rows.filter(
            (r) =>
              (!filter.alive || r.seeds > 0) &&
              (!filter.kind || r.type === filter.kind),
          );
          if (sort.key)
            rows.sort(
              (a, b) =>
                sort.dir *
                (sort.key === "name"
                  ? a.name.localeCompare(b.name, "ru")
                  : a[sort.key] - b[sort.key]),
            );
          return { ...g, rows };
        })
        .filter((g) => g.rows.length),
    [filter, sort],
  );
  const active =
    Number(filter.alive) + Number(!!filter.kind) + Number(!!sort.key);
  return (
    <main id="main" tabIndex="-1">
      <div className="toolbar">
        <div className="heading">
          <h1>{title}</h1>
          {(home || page.path === "/top") && (
            <span className="period">
              <Clock3 />
              За 24 часа
            </span>
          )}
        </div>
        {!!groups.length && (
          <div className="controls">
            <Button
              variant="outline"
              aria-expanded={show}
              onClick={() => setShow(!show)}
            >
              <ListFilter />
              Фильтры{active > 0 && <b>{active}</b>}
              <ChevronDown />
            </Button>
            <div className="segment" role="group" aria-label="Вид раздач">
              {[
                ["list", List, "Список"],
                ["cards", LayoutGrid, "Карточки"],
              ].map(([view, I, label]) => (
                <IconBtn
                  key={view}
                  label={label}
                  aria-pressed={p.view === view}
                  onClick={() => save({ view })}
                >
                  <I />
                </IconBtn>
              ))}
            </div>
          </div>
        )}
      </div>
      {show && (
        <div className="filters">
          <div className="filterline">
            <label>
              Тип на странице
              <select
                value={filter.kind}
                onChange={(e) => setFilter({ ...filter, kind: e.target.value })}
              >
                <option value="">Все типы</option>
                {kinds.map((k) => (
                  <option key={k} value={k}>
                    {types[k][1]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Сортировка
              <select
                value={sort.key}
                onChange={(e) =>
                  setSort({
                    key: e.target.value,
                    dir: e.target.value === "name" ? 1 : -1,
                  })
                }
              >
                <option value="">Как на сайте</option>
                {Object.entries(sortOptions).map(([v, s]) => (
                  <option key={v} value={v}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            {sort.key && (
              <IconBtn
                label={sort.dir === 1 ? "По убыванию" : "По возрастанию"}
                onClick={() => setSort({ ...sort, dir: -sort.dir })}
              >
                {sort.dir === 1 ? <ArrowUp /> : <ArrowDown />}
              </IconBtn>
            )}
            <label className="alive">
              <input
                type="checkbox"
                checked={filter.alive}
                onChange={(e) =>
                  setFilter({ ...filter, alive: e.target.checked })
                }
              />
              Только с сидами
            </label>
            <Button
              variant="ghost"
              onClick={() => {
                setFilter(defaultFilter);
                setSort(defaultSort);
              }}
            >
              Сбросить
            </Button>
          </div>
          {mode && (
            <a className="modelink" href={mode}>
              {groups.length > 1
                ? "Показывать общим списком"
                : "Группировать по категориям"}
            </a>
          )}
          {advanced && <slot name="advanced" />}
          <p role="status">
            На странице показано {shown.reduce((n, g) => n + g.rows.length, 0)}{" "}
            из {groups.reduce((n, g) => n + g.rows.length, 0)}
          </p>
        </div>
      )}
      {!!groups.length &&
        (!shown.length ? (
          <div className="empty">
            <h2>Нет раздач с такими фильтрами</h2>
            <Button onClick={() => setFilter(defaultFilter)}>
              Сбросить фильтры
            </Button>
          </div>
        ) : (
          <Results p={p} groups={shown} sort={sort} setSort={setSort} />
        ))}
    </main>
  );
}
function App({ p }) {
  const [modal, open] = useState(""),
    [account, setAccount] = useState(
      !!document.querySelector('#menu_right_side a[href*="profile"]'),
    );
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const menu = document.querySelector("#menu_right_side");
    const update = () =>
      setAccount(!!menu?.querySelector('a[href*="profile"]'));
    const observer = new MutationObserver(update);
    if (menu) observer.observe(menu, { childList: true, subtree: true });
    update();
    const scroll = () => setScrolled(window.scrollY > 640);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <div className="shell">
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          host.shadowRoot.querySelector("main").focus();
        }}
      >
        К содержимому
      </a>
      <aside>
        <div className="brandrow">
          <Brand />
        </div>
        <Rail open={open} />
      </aside>
      <Header p={p} open={open} account={account} />
      <Main p={p} />
      {modal && (
        <Modal
          key={modal}
          title={
            { menu: "Меню", settings: "Настройки", news: "Новости трекера" }[
              modal
            ]
          }
          close={() => open("")}
          drawer={modal === "menu"}
        >
          {modal === "menu" ? (
            <Rail open={open} />
          ) : modal === "settings" ? (
            <Options p={p} />
          ) : (
            page.news.map((n) => (
              <a className="news" key={n.url} href={n.url}>
                <small>{n.date}</small>
                {n.title}
              </a>
            ))
          )}
        </Modal>
      )}
      {scrolled && (
        <IconBtn
          label="Наверх"
          className="up"
          onClick={() => window.scrollTo(0, 0)}
        >
          <ArrowUpToLine />
        </IconBtn>
      )}
    </div>
  );
}
function stop() {
  if (!host) return;
  root?.unmount();
  if (marker?.isConnected) {
    page.filter.removeAttribute("slot");
    marker.replaceWith(page.filter);
  }
  host.remove();
  root = null;
  host = null;
  viewport?.remove();
  doc.removeAttribute("data-rm");
  doc.removeAttribute("data-rm-list");
  if (!oldLang) doc.removeAttribute("lang");
}
function render() {
  if (!prefs.enabled && !popup) {
    stop();
    return;
  }
  if (!host) {
    if (!popup) {
      page = collect();
      if (!page) return;
      if (!document.querySelector("meta[name=viewport]")) {
        viewport = document.createElement("meta");
        viewport.name = "viewport";
        viewport.content = "width=device-width, initial-scale=1";
        document.head.append(viewport);
      }
    }
    oldLang = doc.lang;
    doc.lang = oldLang || "ru";
    host = document.createElement("div");
    host.id = "rm-root";
    const shadow = host.attachShadow({ mode: "open" });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(tw + "\n" + css);
    shadow.adoptedStyleSheets = [sheet];
    const container = document.createElement("div");
    shadow.append(container);
    root = createRoot(container, {
      onUncaughtError(err) {
        console.error("Rutor Modern", err);
        queueMicrotask(stop);
      },
    });
    if (!popup && page.groups.length) {
      doc.setAttribute("data-rm-list", "");
      if (page.filter) {
        marker = document.createComment("rm-advanced");
        page.filter.replaceWith(marker);
        page.filter.slot = "advanced";
        host.append(page.filter);
      }
    }
    if (!popup) prepareLegacy();
    document.body.prepend(host);
  }
  if (doc.dataset.rm && doc.dataset.rm !== prefs.theme) {
    const el = host;
    el.setAttribute("data-theme-swap", "");
    requestAnimationFrame(() => {
      void el.offsetWidth;
      requestAnimationFrame(() => el.removeAttribute("data-theme-swap"));
    });
  }
  doc.dataset.rm = prefs.theme;
  root.render(
    popup ? (
      <div className="popup">
        <Brand />
        <Options p={prefs} />
      </div>
    ) : (
      <App p={prefs} />
    ),
  );
}
function prepareLegacy() {
  const content = page.content;
  if (
    page.filter &&
    page.category &&
    page.filter.querySelector("#category_id")?.value === "0"
  ) {
    page.filter.querySelector("#category_id").value = page.category[0];
  }
  for (const s of content.querySelectorAll(".hidehead[onclick]")) {
    if (s.hasAttribute("data-rm-access")) continue;
    s.setAttribute("data-rm-access", "");
    s.setAttribute("role", "button");
    s.tabIndex = 0;
    const expanded = () =>
      s.setAttribute(
        "aria-expanded",
        getComputedStyle(s.nextElementSibling).display !== "none",
      );
    s.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        s.click();
      }
    });
    s.addEventListener("click", () => queueMicrotask(expanded));
    expanded();
  }
  const labels = {
    inputtext_id: "Поисковый запрос",
    search_method: "Способ поиска",
    search_in: "Область поиска",
    category_id: "Категория",
    sort_id: "Сортировать по",
    datepicker1: "Дата начала",
    datepicker2: "Дата окончания",
  };
  for (const [id, label] of Object.entries(labels))
    document.getElementById(id)?.setAttribute("aria-label", label);
  for (const field of content.querySelectorAll(
    'table:has(form[action*="users.php"]) input:not([type="submit"])',
  )) {
    const label = field
      .closest("td")
      ?.previousElementSibling?.textContent.trim();
    if (label && !field.hasAttribute("aria-label"))
      field.setAttribute("aria-label", label);
  }
  for (const a of content.querySelectorAll('#download a[href^="magnet:"]'))
    a.setAttribute("aria-label", "Открыть magnet-ссылку");
  for (const img of content.querySelectorAll("h3 a img:not([alt])"))
    img.alt = img.parentNode.href.split("/").pop();
}
async function start() {
  try {
    prefs = await chrome.storage.local.get(initial);
    render();
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      for (const [k, { newValue }] of Object.entries(changes))
        if (Object.hasOwn(initial, k)) prefs[k] = newValue ?? initial[k];
      render();
    });
  } catch (e) {
    console.error("Rutor Modern", e);
    stop();
  } finally {
    doc.removeAttribute("data-rm-loading");
    doc.removeAttribute("data-rm-night-start");
  }
}
start();

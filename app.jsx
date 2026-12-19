import { GalleryProvider } from "./components/gallery";
import { Hint, Stamp } from "./components/hints";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const queryClient = new QueryClient();
import React, { useEffect, useRef, useState, memo } from "react";
import { createRoot } from "react-dom/client";
import {
  LazyMotion,
  domAnimation,
  MotionConfig,
  m,
  AnimatePresence,
} from "motion/react";
import {
  Moon,
  Sun,
  LogIn,
  Bell,
  Plus,
  ArrowUp,
  ExternalLink,
  ArrowRight,
  UserRound,
} from "lucide-react";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  SidebarMenuButton,
  TooltipProvider,
  Button,
  Separator,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  FieldGroup,
  FieldDescription,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  ItemGroup,
  Item,
  ItemContent,
  ItemTitle,
  ItemDescription,
  Alert,
  AlertTitle,
  AlertDescription,
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "./components/index";
import { AppSidebar, logoURL } from "./components/app-sidebar";
import { Setting, QuickSearch, Advanced, NoRows, Fade } from "./controls";
import { Account, Directory, Contact, Detail, Comments } from "./pages";
import { Results } from "./results";
import { collect } from "./data";
import { attachContent } from "./bridge";
import styles from "./tw-out.css";

const popup = location.protocol === "chrome-extension:";
const doc = document.documentElement;
const initial = {
  enabled: true,
  theme: "light",
  compact: true,
  view: "list",
  readNews: "",
  sidebar: true,
};
const save = (patch) => chrome.storage.local.set(patch);
let host,
  root,
  page,
  oldLang,
  viewport,
  prefs = { ...initial };
function Options({ p }) {
  return (
    <FieldGroup>
      {popup && (
        <Setting
          label="Новое оформление"
          value={p.enabled}
          update={(enabled) => save({ enabled })}
        />
      )}
      <Setting
        label="Тёмная тема"
        value={p.theme === "dark"}
        update={(dark) => save({ theme: dark ? "dark" : "light" })}
      />
      <Setting
        label="Компактные строки"
        value={p.compact}
        update={(compact) => save({ compact })}
      />
    </FieldGroup>
  );
}
function Popup({ p }) {
  return (
    <Card className="popup">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Avatar>
            <AvatarImage src={logoURL} />
            <AvatarFallback>R</AvatarFallback>
          </Avatar>
          Rutor Modern
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Options p={p} />
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          variant="outline"
          nativeButton={false}
          render={
            <a href="https://rutor.info/" target="_blank" rel="noopener" />
          }
        >
          Открыть Rutor
          <ExternalLink data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  );
}
function Header({ p, account, open }) {
  const dark = p.theme === "dark";
  return (
    <header className="page-bar">
      <Hint side="bottom" label="Переключить меню">
        <SidebarTrigger aria-label="Переключить меню" />
      </Hint>
      <Separator orientation="vertical" className="hidden sm:block" />
      <QuickSearch page={page} />
      <div className="ms-auto flex items-center gap-1">
        <Button
          className="hidden md:inline-flex"
          variant="ghost"
          nativeButton={false}
          render={<a href="/upload.php" />}
        >
          <Plus data-icon="inline-start" />
          Залить
        </Button>
        <Hint side="bottom" label={dark ? "Светлая тема" : "Тёмная тема"}>
          <Button
            variant="ghost"
            size="icon"
            aria-label={dark ? "Включить светлую тему" : "Включить тёмную тему"}
            onClick={() => save({ theme: dark ? "light" : "dark" })}
          >
            <Fade change={p.theme}>{dark ? <Sun /> : <Moon />}</Fade>
          </Button>
        </Hint>
        {!!page.news.length && (
          <Hint side="bottom" label="Новости трекера">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Новости трекера"
              className="relative"
              onClick={() => {
                window.scrollTo(0, 0);
                open((previous) => (previous ? "" : "news"));
                save({ readNews: page.news[0].url });
              }}
            >
              <Bell />
              {p.readNews !== page.news[0].url && (
                <span className="notification" />
              )}
            </Button>
          </Hint>
        )}
        <Button
          nativeButton={false}
          variant="outline"
          className="ms-2 hidden sm:inline-flex"
          render={<a href={account ? "/profile.php" : "/users.php"} />}
        >
          {account ? (
            <UserRound data-icon="inline-start" />
          ) : (
            <LogIn data-icon="inline-start" />
          )}
          {account ? "Профиль" : "Войти"}
        </Button>
      </div>
    </header>
  );
}
function Footer() {
  return (
    <footer className="site-end">
      <Separator />
      <div className="flex items-center flex-wrap gap-x-4 gap-y-1">
        <Button
          size="sm"
          className="px-0"
          variant="link"
          nativeButton={false}
          render={<a href="/" />}
        >
          <img src={logoURL} alt="" width="20" height="20" />
          Rutor
        </Button>
        <nav
          className="flex flex-wrap gap-x-4"
          aria-label="Ссылки внизу страницы"
        >
          {[
            ["Категории", "/categories"],
            ["Поиск", "/search/"],
            ["Помощь", "/torrent/145012"],
            ["Контакты", "/advertise.php"],
          ].map(([label, url]) => (
            <Button
              key={url}
              className="px-0 text-muted-foreground"
              size="sm"
              variant="link"
              nativeButton={false}
              render={<a href={url} />}
            >
              {label}
            </Button>
          ))}
        </nav>
        <Button
          variant="ghost"
          size="sm"
          className="ms-auto"
          onClick={() => window.scrollTo(0, 0)}
        >
          Наверх
          <ArrowUp data-icon="inline-end" />
        </Button>
      </div>
      <p className="caption">
        Файлы предоставляют пользователи. Администрация не отвечает за их
        содержание. На сервере хранятся только торрент-файлы.
      </p>
    </footer>
  );
}
function BackTop() {
  const [show, set] = useState(false),
    [bottom, atEnd] = useState(false);
  useEffect(() => {
    const sentinel = host.shadowRoot.querySelector("[data-slot=sidebar-inset]");
    const observer = new IntersectionObserver(
      ([entry]) =>
        set(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "620px 0px 0px 0px" },
    );
    observer.observe(sentinel.querySelector("#page-start"));
    const foot = new IntersectionObserver(([entry]) =>
      atEnd(entry.isIntersecting),
    );
    foot.observe(sentinel.querySelector("footer.site-end"));
    return () => {
      observer.disconnect();
      foot.disconnect();
    };
  }, []);
  return (
    <Fade>
      {show && !bottom && (
        <Button
          aria-label="Наверх"
          title="Наверх"
          className="back-top"
          variant="outline"
          size="icon"
          onClick={() => window.scrollTo(0, 0)}
        >
          <ArrowUp />
        </Button>
      )}
    </Fade>
  );
}
const Content = memo(function Content({ view, compact }) {
  if (page.groups.length)
    return <Results page={page} view={view} compact={compact} save={save} />;
  if (page.catalog) return <Directory catalog={page.catalog} />;
  if (page.auth) return <Account forms={page.auth} />;
  if (page.contact) return <Contact notes={page.contact} />;
  if (page.filter)
    return (
      <>
        <h1>{page.search != null ? "Расширенный поиск" : "Все раздачи"}</h1>
        <Advanced page={page} />
        {page.empty && (
          <NoRows
            title="Раздач не найдено"
            note="Попробуйте другие слова или измените категорию."
          />
        )}
      </>
    );
  if (page.info || page.messages)
    return (
      <>
        {page.info && <Detail info={page.info} title={page.title} />}
        {page.messages && <Comments page={page} />}
      </>
    );
  return (
    <>
      <h1>{page.title}</h1>
      {page.chat && (
        <Alert>
          <AlertTitle>Чат работает на отдельном сайте</AlertTitle>
          <AlertDescription>
            Если браузер не загрузил чат, откройте его по{" "}
            <a href={page.chat} rel="noopener noreferrer">
              ссылке Rutor
            </a>
            .
          </AlertDescription>
        </Alert>
      )}
    </>
  );
});
function App({ p }) {
  const [modal, open] = useState(""),
    [account, setAccount] = useState(
      !!document.querySelector('#menu_right_side a[href*="profile"]'),
    );
  useEffect(() => {
    const menu = document.querySelector("#menu_right_side");
    const sync = () => setAccount(!!menu?.querySelector('a[href*="profile"]'));
    const observer = new MutationObserver(sync);
    if (menu) observer.observe(menu, { childList: true, subtree: true });
    sync();
    const jump = () => {
      const name = location.hash.slice(1);
      if (/^c_\d+$/.test(name))
        host.shadowRoot
          .querySelector('[data-comment="' + name + '"]')
          ?.scrollIntoView();
    };
    jump();
    window.addEventListener("hashchange", jump);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", jump);
    };
  }, []);
  return (
    <SidebarProvider
      open={p.sidebar}
      onOpenChange={(sidebar) => save({ sidebar })}
    >
      <Button
        className="skip"
        onClick={() => host.shadowRoot.getElementById("rm-main").focus()}
      >
        К содержимому
      </Button>
      <AppSidebar page={page} account={account} />
      <SidebarInset className="min-w-0">
        <Header p={p} account={account} open={open} />
        <div id="rm-main" tabIndex={-1} className="frame">
          <div id="page-start" aria-hidden="true" />
          <Fade change={modal}>
            {modal && (
              <Card size="sm">
                <CardHeader className="flex items-center justify-between">
                  <CardTitle>Новости трекера</CardTitle>
                  <Button size="sm" variant="ghost" onClick={() => open("")}>
                    Закрыть
                  </Button>
                </CardHeader>
                <CardContent>
                  <ItemGroup>
                    {page.news.map((n) => (
                      <Item key={n.url} render={<a href={n.url} />}>
                        <ItemContent>
                          <ItemTitle>{n.title}</ItemTitle>
                          <ItemDescription>
                            <Stamp value={n.date} />
                          </ItemDescription>
                        </ItemContent>
                        <ArrowRight />
                      </Item>
                    ))}
                  </ItemGroup>
                </CardContent>
              </Card>
            )}
          </Fade>
          <Content view={p.view} compact={p.compact} />
          <slot name="site" />
        </div>
        <Footer />
        <BackTop />
      </SidebarInset>
    </SidebarProvider>
  );
}
function stop() {
  if (!host) return;
  root?.unmount();
  page?.detach?.();
  host.remove();
  host = null;
  root = null;
  page = null;
  viewport?.remove();
  viewport = null;
  doc.removeAttribute("data-rm");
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
    const shadow = host.attachShadow({ mode: "open" }),
      sheet = new CSSStyleSheet();
    sheet.replaceSync(styles);
    shadow.adoptedStyleSheets = [sheet];
    const container = document.createElement("div");
    shadow.append(container);
    root = createRoot(container, {
      onUncaughtError(e) {
        console.error("Rutor Modern", e);
        queueMicrotask(stop);
      },
    });
    document.body.prepend(host);
    if (!popup) attachContent(page, host);
  }
  if (doc.dataset.rm && doc.dataset.rm !== prefs.theme) {
    const el = host;
    el.toggleAttribute("data-theme-swap", true);
    requestAnimationFrame(() => {
      void el.offsetWidth;
      requestAnimationFrame(() => el.removeAttribute("data-theme-swap"));
    });
  }
  doc.dataset.rm = prefs.theme;
  host.classList.toggle("dark", prefs.theme === "dark");
  root.render(
    <QueryClientProvider client={queryClient}>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <TooltipProvider delay={350}>
            {popup ? (
              <Popup p={prefs} />
            ) : (
              <GalleryProvider>
                <App p={prefs} />
              </GalleryProvider>
            )}
          </TooltipProvider>
        </MotionConfig>
      </LazyMotion>
    </QueryClientProvider>,
  );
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

import { RichSlot, Guide } from "./components/spoilers";
import { Hint, Stamp } from "./components/hints";
import { ReleaseFacts } from "./components/release-facts";
import { LoginForm } from "./components/login-form";
import { SignupForm } from "./components/signup-form";
import React, { useState, useRef, useMemo, useLayoutEffect } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Download,
  Magnet,
  Folder,
  MessageSquare,
  Ellipsis,
  Hash,
  Star,
  Search,
  SlidersHorizontal,
  ExternalLink,
} from "lucide-react";
import {
  Button,
  Badge,
  Card,
  CardAction,
  CardTitle,
  CardHeader,
  CardDescription,
  CardContent,
  CardFooter,
  Avatar,
  AvatarImage,
  AvatarFallback,
  Field,
  FieldLabel,
  FieldGroup,
  FieldDescription,
  Input,
  Textarea,
  Separator,
  Item,
  ItemGroup,
  ItemTitle,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemActions,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  Alert,
  AlertTitle,
  AlertDescription,
} from "./components/index";
import { types } from "./data";
import { Query, Fade, NoRows, Advanced } from "./controls";
import { Listing } from "./results";
import { cn } from "./lib/utils";
function Category({ row, force }) {
  const [open, setOpen] = useState(false);
  const Icon = types[row.kind][0],
    list = row.items,
    first = force ? list : list.slice(0, 4);
  const more = list.length > first.length;
  return (
    <Card className={cn("category", open && more && "expanded")}>
      <CardHeader>
        <CardTitle>
          <a href={row.href}>
            <Icon />
            {row.label}
            <ChevronRight />
          </a>
        </CardTitle>
        {!list.length && <CardDescription>Все раздачи раздела</CardDescription>}
      </CardHeader>
      {list.length > 0 && (
        <CardContent>
          <Collapsible open={open} onOpenChange={setOpen}>
            <div className="taglinks">
              {first.map(({ label, href }, i) => (
                <Button
                  key={i}
                  size="xs"
                  variant="secondary"
                  nativeButton={false}
                  render={<a href={href} />}
                >
                  {label}
                </Button>
              ))}
              {more && (
                <CollapsibleTrigger
                  render={<Button size="xs" variant="outline" />}
                >
                  {open ? "Свернуть" : "Ещё " + (list.length - first.length)}
                  <ChevronDown data-icon="inline-end" />
                </CollapsibleTrigger>
              )}
            </div>
            {more && (
              <CollapsibleContent>
                <div className="taglinks pt-2">
                  {list.slice(4).map(({ group, label, href }, i) => (
                    <React.Fragment key={i}>
                      {group && group !== list[i + 3].group && (
                        <h3 className="w-full pt-2">{group}</h3>
                      )}
                      <Button
                        variant="secondary"
                        size="xs"
                        nativeButton={false}
                        render={<a href={href} />}
                      >
                        {label}
                      </Button>
                    </React.Fragment>
                  ))}
                </div>
              </CollapsibleContent>
            )}
          </Collapsible>
        </CardContent>
      )}
    </Card>
  );
}
export function Directory({ catalog }) {
  const [query, change] = useState(""),
    [tab, select] = useState("categories");
  const term = query.trim().toLocaleLowerCase("ru");
  const matches = (r) => r.label.toLocaleLowerCase("ru").includes(term);
  const rows = catalog.rows
    .map((r) =>
      matches(r) ? r : { ...r, items: r.items.filter(matches), force: true },
    )
    .filter((r) => r.items.length || matches(r));
  const extra = catalog.extra
    .find((r) => r.label === tab)
    ?.items.filter(matches);
  return (
    <>
      <div className="toolbar">
        <h1>Категории</h1>
        <div className="catalog-query">
          <Query
            label="Поиск по каталогу"
            placeholder={
              tab === "categories"
                ? "Категория, жанр или формат…"
                : "Поиск по названию…"
            }
            value={query}
            onChange={change}
          />
        </div>
      </div>
      <Tabs
        value={tab}
        onValueChange={(v) => {
          select(v);
          change("");
        }}
      >
        <TabsList className="max-w-full flex-wrap h-auto">
          <TabsTrigger value="categories">Разделы</TabsTrigger>
          {catalog.extra.map((t) => (
            <TabsTrigger key={t.label} value={t.label}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={tab} className="pt-3">
          <Fade change={tab}>
            {(extra || rows).length ? (
              extra ? (
                <Card>
                  <CardContent>
                    <div className="taglinks">
                      {extra.map((item, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          nativeButton={false}
                          render={<a href={item.href} />}
                        >
                          {item.label}
                        </Button>
                      ))}
                      <Button
                        variant="link"
                        nativeButton={false}
                        render={<a href="/torrent/139175/" />}
                      >
                        Условия участия
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="category-grid">
                  {rows.map((row) => (
                    <Category row={row} key={row.id} force={row.force} />
                  ))}
                </div>
              )
            ) : (
              <NoRows
                note="Попробуйте другое название."
                reset={() => change("")}
              />
            )}
          </Fade>
        </TabsContent>
      </Tabs>
    </>
  );
}
export function Account({ forms }) {
  const [step, change] = useState("login");
  const form = forms.find((f) => f.action.endsWith("?" + step));
  return (
    <div className="account">
      <Fade change={step}>
        {step === "login" ? (
          <LoginForm {...form} change={change} />
        ) : step === "register" ? (
          <SignupForm {...form} change={change} />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>
                <h1>Восстановить пароль</h1>
              </CardTitle>
              <CardDescription>
                Укажите почту, которую использовали при регистрации.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form {...form}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="mail">Электронная почта</FieldLabel>
                    <Input
                      id="mail"
                      name="mail"
                      type="email"
                      autoComplete="email"
                      required
                    />
                  </Field>
                  <Field>
                    <Button type="submit">Восстановить пароль</Button>
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => change("login")}
                    >
                      Вернуться ко входу
                    </Button>
                  </Field>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>
        )}
      </Fade>
    </div>
  );
}
export function Contact({ notes }) {
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>
          <h1>Связаться с администрацией</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action="/advertise.php" method="post">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Электронная почта</FieldLabel>
              <Input id="email" type="email" name="email" />
            </Field>
            <Field>
              <FieldLabel htmlFor="contacts">
                Компания и контактные данные
              </FieldLabel>
              <Textarea name="contacts" id="contacts" rows={4} />
            </Field>
            <Field>
              <FieldLabel htmlFor="offer">Текст предложения</FieldLabel>
              <Textarea name="offer" id="offer" rows={7} />
            </Field>
            {notes.map((n, i) => (
              <FieldDescription key={i}>{n}</FieldDescription>
            ))}
            <Button type="submit">Отправить</Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
export function Detail({ info, title }) {
  const [showSearch, toggleSearch] = useState(false);
  return (
    <article className="release flex flex-col gap-4">
      <div className="release-heading">
        {info.category?.href && (
          <Button
            nativeButton={false}
            variant="link"
            size="sm"
            render={<a href={info.category.href} />}
          >
            {info.category.label}
          </Button>
        )}
        <h1>{title}</h1>
      </div>
      <Card>
        <CardHeader className="release-tools">
          {info.download && (
            <Button
              nativeButton={false}
              render={<a href={info.download} title={info.file} />}
            >
              <Download data-icon="inline-start" />
              Скачать торрент{info.size ? " · " + info.size : ""}
            </Button>
          )}
          {info.magnet && (
            <Button
              variant="outline"
              nativeButton={false}
              render={<a href={info.magnet} />}
            >
              <Magnet data-icon="inline-start" />
              Magnet
            </Button>
          )}
          {info.extras.length > 0 && (
            <DropdownMenu modal={false}>
              <Hint label="Ещё действия">
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Ещё действия"
                    />
                  }
                >
                  <Ellipsis />
                </DropdownMenuTrigger>
              </Hint>
              <DropdownMenuContent align="start" className="actions-menu">
                <DropdownMenuGroup>
                  {info.extras.map((a, i) =>
                    a.href ? (
                      <DropdownMenuItem
                        key={i}
                        nativeButton={false}
                        render={<a href={a.href} />}
                      >
                        {a.label}
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        key={i}
                        onClick={
                          a.search ? () => toggleSearch((v) => !v) : a.invoke
                        }
                      >
                        {a.label}
                      </DropdownMenuItem>
                    ),
                  )}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </CardHeader>
        {showSearch && (
          <CardContent>
            <Alert>
              <AlertTitle>Поиск из адресной строки</AlertTitle>
              <AlertDescription>
                В Chrome откройте «Настройки» → «Поисковая система» →
                «Управление поисковыми системами и поиском по сайту». Добавьте
                Rutor с адресом <code>https://rutor.info/search/%s</code>.
              </AlertDescription>
              <Button
                size="sm"
                variant="link"
                onClick={() => toggleSearch(false)}
              >
                Закрыть
              </Button>
            </Alert>
          </CardContent>
        )}
        <Separator />
        <CardContent>
          {info.guide ? (
            <Guide groups={info.guide} />
          ) : (
            <div className="release-body">
              {info.poster && (
                <Avatar className="poster">
                  <AvatarImage alt="" src={info.poster} />
                  <AvatarFallback>
                    <Folder />
                  </AvatarFallback>
                </Avatar>
              )}
              <div className="min-w-0">
                {info.leading && <slot name={info.leading} />}
                <RichSlot name={info.description} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <ReleaseFacts info={info} />
      {info.related.length > 0 && (
        <section className="related">
          <h2>
            {info.relatedTitle}{" "}
            <Badge variant="secondary">{info.related.length}</Badge>
          </h2>
          <Listing rows={info.related} label={info.relatedTitle} compact />
        </section>
      )}
    </article>
  );
}
const Message = React.memo(function Message({ c, i }) {
  return (
    <React.Fragment key={c.id || i}>
      {i > 0 && <Separator />}
      <Item className="message" data-comment={c.id}>
        <ItemMedia>
          <Avatar>
            <AvatarFallback>
              {c.author?.slice(0, 1).toUpperCase() || "?"}
            </AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          {c.href && (
            <ItemTitle>
              <a href={c.href}>{c.title}</a>
            </ItemTitle>
          )}
          <div className="byline">
            <strong>
              {c.authorURL ? <a href={c.authorURL}>{c.author}</a> : c.author}
            </strong>
            <span className="caption">
              <Stamp value={c.date} />
            </span>
            {c.rating && (
              <Badge variant="secondary">
                <Star data-icon="inline-start" />
                {c.rating}
              </Badge>
            )}
            {c.extras && <slot name={c.extras} />}
          </div>
          <RichSlot name={c.body} />
        </ItemContent>
      </Item>
    </React.Fragment>
  );
});
function Thread({ messages }) {
  const batch = 40;
  const anchor = useRef(null);
  const hashIndex = () =>
    messages.findIndex((c) => c.id && "#" + c.id === location.hash);
  const [count, show] = useState(() => Math.max(batch, hashIndex() + 1));
  const more = React.useCallback(() => show((current) => current + batch), []);
  React.useEffect(() => {
    if (!anchor.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) more();
      },
      { rootMargin: "700px" },
    );
    observer.observe(anchor.current);
    return () => observer.disconnect();
  }, [count, more]);
  React.useEffect(() => {
    const find = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f")
        show(messages.length);
    };
    const jump = () => {
      const i = hashIndex();
      if (i < 0) return;
      show((current) => Math.max(current, i + 1));
      requestAnimationFrame(() =>
        document
          .querySelector("#rm-root")
          ?.shadowRoot?.querySelector('[data-comment="' + messages[i].id + '"]')
          ?.scrollIntoView(),
      );
    };
    window.addEventListener("keydown", find);
    window.addEventListener("hashchange", jump);
    return () => {
      window.removeEventListener("keydown", find);
      window.removeEventListener("hashchange", jump);
    };
  }, [messages]);
  return (
    <>
      {messages.slice(0, count).map((c, i) => (
        <Message key={c.id || i} c={c} i={i} />
      ))}
      {messages.length > count && (
        <Button ref={anchor} variant="outline" onClick={more}>
          Показать ещё комментарии
        </Button>
      )}
    </>
  );
}
export function Comments({ page }) {
  const messages = page.messages;
  return (
    <section className="discussion">
      <div className="toolbar">
        {page.info ? (
          <h2>
            Комментарии <Badge variant="secondary">{messages.length}</Badge>
          </h2>
        ) : (
          <h1>Последние комментарии</h1>
        )}
        {page.write && (
          <Button
            nativeButton={false}
            render={<a href={page.write} />}
            variant="outline"
          >
            <MessageSquare data-icon="inline-start" />
            Написать комментарий
          </Button>
        )}
      </div>
      {!messages.length ? (
        <NoRows
          title="Комментариев пока нет"
          note={
            page.write ? "Вы можете начать обсуждение." : "Загляните позже."
          }
        />
      ) : (
        <Card className="messages">
          <CardContent>
            <ItemGroup>
              <Thread messages={messages} />
            </ItemGroup>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

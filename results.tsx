import type { ReleaseRow, TrackerPage } from "./data";
type RowProps = { r: ReleaseRow };
type ListProps = {
  rows: ReleaseRow[];
  label: string;
  card?: boolean;
  compact?: boolean;
};
type GroupProps = ListProps & {
  sort: typeof original;
  setSort: React.Dispatch<React.SetStateAction<typeof original>>;
};
import { Hint, Stamp } from "./components/hints";
import type React from "react";
import {
  useState,
  useCallback,
  useMemo,
  useRef,
  useLayoutEffect,
  useEffect,
  memo,
  useDeferredValue,
} from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import {
  ArrowUp,
  ArrowDown,
  Download,
  Magnet,
  MessageSquare,
  Clock3,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import {
  Button,
  Badge,
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Card,
  CardHeader,
  CardTitle,
  CardFooter,
  ToggleGroup,
  ToggleGroupItem,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  ItemMedia,
} from "./components/index";
import { types } from "./data";
import { filterGroups, defaults, original } from "./model";
import { LocalFilters, Advanced, Fade, NoRows } from "./controls";
import { cn } from "./lib/utils";
export function Actions({ r }: RowProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      {r.magnet && (
        <Hint label="Открыть magnet-ссылку">
          <Button
            nativeButton={false}
            render={<a href={r.magnet} />}
            size="icon-sm"
            variant="ghost"

            aria-label={"Открыть magnet-ссылку «" + r.title + "»"}
          >
            <Magnet />
          </Button>
        </Hint>
      )}
      {r.download && (
        <Hint label="Скачать торрент">
          <Button
            nativeButton={false}
            render={<a href={r.download} />}
            size="icon-sm"
            variant="outline"

            aria-label={"Скачать торрент «" + r.title + "»"}
          >
            <Download />
          </Button>
        </Hint>
      )}
    </div>
  );
}
function Identity({ r }: RowProps) {
  const [Icon, label] = types[r.type];
  return (
    <div className="identity">
      <ItemMedia variant="icon">
        <Icon />
      </ItemMedia>
      <div className="min-w-0">
        <a
          href={r.url}
          aria-label={r.name}
          title={r.name}
          className="entrytitle"
        >
          {r.title}
        </a>
        <div className="meta">
          <span>{label}</span>
          {r.year && <span>· {r.year}</span>}
          {r.badges.map((b) => (
            <Badge key={b} variant="secondary">
              {b}
            </Badge>
          ))}
          {r.detail && <span className="suffix">{r.detail}</span>}
          {r.comments && (
            <Badge
              variant="outline"
              aria-label={"Комментариев " + r.comments}
              className="comment-count"
            >
              <MessageSquare />
              {r.comments}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
function Peers({ r, up = false }: RowProps & { up?: boolean }) {
  return (
    <Badge
      variant="secondary"
      className={up ? "seeds" : "leeches"}
      aria-label={(up ? "Сиды " : "Личи ") + (up ? r.seeds : r.leeches)}
    >
      {up ? <ArrowUp /> : <ArrowDown />}
      {up ? r.seeds : r.leeches}
    </Badge>
  );
}
const Entry = memo(function Entry({
  r,
  card,
  index,
}: RowProps & { card: boolean; index: number }) {
  if (card)
    return (
      <Card size="sm" className="entry-card ring-0">
        <CardHeader>
          <CardTitle>
            <Identity r={r} />
          </CardTitle>
        </CardHeader>
        <CardFooter className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>{r.size}</span>
          <Peers r={r} up />
          <Peers r={r} />
          <span className="caption">
            <Stamp value={r.date} />
          </span>
          <div className="ms-auto">
            <Actions r={r} />
          </div>
        </CardFooter>
      </Card>
    );
  return (
    <TableRow aria-rowindex={index + 2}>
      <TableCell>
        <Identity r={r} />
      </TableCell>
      <TableCell>{r.size}</TableCell>
      <TableCell>
        <Peers r={r} up />
      </TableCell>
      <TableCell>
        <Peers r={r} />
      </TableCell>
      <TableCell className="caption">
        <Stamp value={r.date} />
      </TableCell>
      <TableCell>
        <Actions r={r} />
      </TableCell>
    </TableRow>
  );
});
const headings = [
  ["name", "Название"],
  ["bytes", "Размер"],
  ["seeds", "Сиды"],
  ["leeches", "Личи"],
  ["time", "Дата"],
];
function Columns({ sort, setSort }: Pick<GroupProps, "sort" | "setSort">) {
  return (
    <TableHeader>
      <TableRow>
        {headings.map(([key, label]) => (
          <TableHead
            className={key}
            key={key}
            scope="col"
            aria-sort={
              sort.key === key
                ? sort.dir > 0
                  ? "ascending"
                  : "descending"
                : undefined
            }
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setSort({
                  key,
                  dir: sort.key === key ? -sort.dir : key === "name" ? 1 : -1,
                })
              }
            >
              {label}
              {sort.key === key &&
                (sort.dir > 0 ? (
                  <ArrowUp data-icon="inline-end" />
                ) : (
                  <ArrowDown data-icon="inline-end" />
                ))}
            </Button>
          </TableHead>
        ))}
        <TableHead scope="col">Действия</TableHead>
      </TableRow>
    </TableHeader>
  );
}
function Windowed({ rows, card, compact }: Omit<ListProps, "label">) {
  const anchor = useRef(null);
  const [box, setBox] = useState({ width: 0, top: 0 });
  const [full, setFull] = useState(false);
  useLayoutEffect(() => {
    function update() {
      const rect = anchor.current.getBoundingClientRect();
      const width = Math.round(rect.width),
        top = Math.round(rect.top + window.scrollY);
      setBox((prev) =>
        prev.width === width && prev.top === top ? prev : { width, top },
      );
    }
    update();
    const observer = new ResizeObserver(update);
    observer.observe(anchor.current.parentElement);
    observer.observe(anchor.current.closest("main"));
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  // Let Chrome's Find command search offscreen titles too.
  useEffect(() => {
    const find = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f")
        setFull(true);
    };
    window.addEventListener("keydown", find);
    return () => window.removeEventListener("keydown", find);
  }, []);
  const cols = card ? Math.max(1, Math.floor((box.width + 12) / 346)) : 1;
  const count = Math.ceil(rows.length / cols);
  const getKey = useCallback(
    (i: number) => rows[i * cols].url + "|" + i,
    [cols, rows],
  );
  const virtual = useWindowVirtualizer({
    count,
    estimateSize: () =>
      card ? 158 : box.width < 735 ? 112 : compact ? 54 : 69,
    enabled: !full,
    getItemKey: getKey,
    overscan: card ? 4 : 8,
    scrollMargin: box.top,
    useFlushSync: false,
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: the virtualizer caches heights across data and breakpoint changes.
  useLayoutEffect(() => {
    virtual.measure();
  }, [rows, cols, card, compact, box.width, virtual]);
  const items: {
    index: number;
    key: React.Key;
    start?: number;
    end?: number;
  }[] = full
    ? Array.from({ length: count }, (_, index) => ({
        index,
        key: getKey(index),
      }))
    : virtual.getVirtualItems();
  const before = full ? 0 : Math.max(0, (items[0]?.start || 0) - box.top);
  const after = full
    ? 0
    : Math.max(0, virtual.getTotalSize() - (items.at(-1)?.end || 0) + box.top);
  const Body = card ? "div" : TableBody;
  return (
    <>
      <Body aria-hidden="true" ref={anchor} style={{ height: before }} />
      {items.map((item) => (
        <Body
          key={item.key}
          className={card ? "card-band" : undefined}
          style={card ? ({ "--cols": cols } as React.CSSProperties) : undefined}
          data-index={item.index}
          ref={full ? undefined : virtual.measureElement}
        >
          {rows
            .slice(item.index * cols, (item.index + 1) * cols)
            .map((r, n) => (
              <Entry
                r={r}
                key={r.url}
                card={card}
                index={item.index * cols + n}
              />
            ))}
        </Body>
      ))}
      <Body aria-hidden="true" style={{ height: after }} />
    </>
  );
}
export const Listing = memo(function Listing({
  rows,
  label,
  card = false,
  compact = false,
}: ListProps) {
  const [sort, setSort] = useState(original);
  const ordered = useMemo(
    () => (sort.key ? filterGroups([{ rows }], defaults, sort)[0].rows : rows),
    [rows, sort],
  );
  return (
    <ResultGroup
      rows={ordered}
      label={label}
      sort={sort}
      setSort={setSort}
      card={card}
      compact={compact}
    />
  );
});
const ResultGroup = memo(function ResultGroup({
  rows,
  label,
  sort,
  setSort,
  card,
  compact,
}: GroupProps) {
  const large = rows.length > 40;
  const entries = large ? (
    <Windowed key={String(card)} rows={rows} card={card} compact={compact} />
  ) : (
    rows.map((r, i) => <Entry r={r} card={card} index={i} key={r.url} />)
  );
  if (card)
    return (
      <div className={cn("cards", !large && "card-grid", compact && "compact")}>
        {entries}
      </div>
    );
  return (
    <div className={cn("listing", compact && "compact")}>
      <Table aria-label={label} aria-rowcount={rows.length + 1}>
        <Columns sort={sort} setSort={setSort} />
        {large ? entries : <TableBody>{entries}</TableBody>}
      </Table>
    </div>
  );
});
export const Results = memo(function Results({
  page,
  view,
  compact,
  save,
}: {
  page: TrackerPage;
  view: string;
  compact: boolean;
  save: (patch: { view: string }) => void;
}) {
  const [filter, setFilter] = useState(defaults),
    [sort, setSort] = useState(original),
    [show, toggle] = useState(false);
  const deferred = useDeferredValue(filter);
  const shown = useMemo(
    () => filterGroups(page.groups, deferred, sort),
    [page.groups, deferred, sort],
  );
  const count = shown.reduce((n, g) => n + g.rows.length, 0);
  const active = !!(filter.kind || filter.alive || filter.text || sort.key);
  const local = (
    <LocalFilters
      groups={page.groups}
      filter={filter}
      setFilter={setFilter}
      sort={sort}
      setSort={setSort}
      count={count}
      mode={page.mode}
    />
  );
  return (
    <>
      <div className="toolbar">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1>{page.title}</h1>
          {(page.home || page.path === "/top") && (
            <Badge variant="secondary">
              <Clock3 data-icon="inline-start" />
              За 24 часа
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Button
            aria-label="Фильтры"
            variant={active ? "secondary" : "outline"}
            aria-expanded={show}
            onClick={() => toggle(!show)}
          >
            <SlidersHorizontal data-icon="inline-start" />
            Фильтры{active && <Badge>{count}</Badge>}
            <ChevronDown data-icon="inline-end" />
          </Button>
          <ToggleGroup
            variant="outline"
            spacing={0}
            aria-label="Вид раздач"
            value={[view]}
            onValueChange={([v]) => v && save({ view: v })}
          >
            <ToggleGroupItem value="list" aria-label="Список" title="Список">
              <List />
            </ToggleGroupItem>
            <ToggleGroupItem
              value="cards"
              title="Карточки"
              aria-label="Карточки"
            >
              <LayoutGrid />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
      <Fade>
        {show &&
          (page.filter ? (
            <Tabs defaultValue="local">
              <TabsList>
                <TabsTrigger value="local">На странице</TabsTrigger>
                <TabsTrigger value="server">
                  {page.search != null ? "Уточнить поиск" : "Весь каталог"}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="local">{local}</TabsContent>
              <TabsContent value="server">
                <Advanced page={page} />
              </TabsContent>
            </Tabs>
          ) : (
            local
          ))}
      </Fade>
      {!count ? (
        <NoRows
          note="Попробуйте другие условия отбора."
          reset={() => {
            setFilter(defaults);
            setSort(original);
          }}
        />
      ) : null}
      <Fade change={view}>
        <div className="result-stack">
          {shown.map((g, i) => (
            <section
              key={g.href || g.label || i}
              className={page.groups.length > 1 ? "grouped" : undefined}
            >
              {page.groups.length > 1 && g.label && (i !== 0 || g.href) && (
                <h2>{g.href ? <a href={g.href}>{g.label} ›</a> : g.label}</h2>
              )}
              <ResultGroup
                rows={g.rows}
                label={g.label || page.title}
                sort={sort}
                setSort={setSort}
                card={view === "cards"}
                compact={compact}
              />
            </section>
          ))}
        </div>
      </Fade>
    </>
  );
});

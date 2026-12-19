import type { TrackerPage } from "./data";
type ChoiceProps = { value: string; update: (v: string) => void };
type SearchOptions = ReturnType<typeof readOptions>;
import { Hint } from "./components/hints";
import { parseStamp } from "./dates";
import React, { useState, useRef, useId } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ru } from "react-day-picker/locale";
import {
  Search,
  X,
  ArrowUp,
  ArrowDown,
  CalendarDays,
  ChevronDown,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
  FieldDescription,
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxTrigger,
  ComboboxValue,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  Calendar,
  Popover,
  PopoverTrigger,
  PopoverContent,
  Switch,
  Card,
  CardContent,
  CardFooter,
  Kbd,
  Empty,
  EmptyTitle,
  EmptyHeader,
  EmptyDescription,
  EmptyContent,
} from "./components/index";
import { categories, types } from "./data";
import {
  matchLabels,
  scopeLabels,
  sortLabels,
  readOptions,
  buildURL,
  fromDate,
  queryError,
  defaults,
  original,
} from "./model";
export const navigate = (href: string) => window.location.assign(href);
export function Fade({
  children,
  change = "open",
  className,
}: React.PropsWithChildren<{ change?: React.Key; className?: string }>) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      {children && (
        <m.div
          key={change}
          className={className}
          initial={{ opacity: 0, y: reduced ? 0 : -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.14, ease: "easeOut" }}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}
export function NoRows({
  title = "Ничего не найдено",
  note,
  reset,
}: {
  title?: string;
  note?: string;
  reset?: () => void;
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{note}</EmptyDescription>
      </EmptyHeader>
      {reset && (
        <EmptyContent>
          <Button variant="outline" onClick={reset}>
            Сбросить фильтры
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
export function Setting({
  label,
  value,
  update,
}: {
  label: string;
  value: boolean;
  update: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <Field orientation="horizontal">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Switch id={id} checked={value} onCheckedChange={update} />
    </Field>
  );
}
export function Query({
  label,
  value,
  onChange,
  placeholder,
  inputRef,
  quick = false,
  error,
  children,
}: React.PropsWithChildren<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
  quick?: boolean;
  error?: string;
}>) {
  const ref = useRef<HTMLInputElement>(null),
    field = inputRef || ref;
  return (
    <InputGroup className={quick ? "quick-search" : undefined}>
      <InputGroupInput
        ref={field}
        aria-label={label}
        aria-invalid={!!error}
        value={value}
        autoComplete="off"
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      <InputGroupAddon>
        {quick ? (
          <InputGroupButton type="submit" size="icon-xs" aria-label="Найти">
            <Search />
          </InputGroupButton>
        ) : (
          <Search />
        )}
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        {value ? (
          <InputGroupButton
            size="icon-xs"
            aria-label={"Очистить " + label}
            onClick={() => {
              onChange("");
              field.current?.focus();
            }}
          >
            <X />
          </InputGroupButton>
        ) : quick ? (
          <Kbd>/</Kbd>
        ) : null}
        {children}
      </InputGroupAddon>
    </InputGroup>
  );
}
export function QuickSearch({ page }: { page: TrackerPage }) {
  const ref = useRef<HTMLInputElement>(null),
    [q, set] = useState(page.search || ""),
    [error, invalid] = useState("");
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.composedPath()[0] as HTMLElement;
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.defaultPrevented &&
        !el.isContentEditable &&
        !el.matches?.("input,textarea,select") &&
        !(ref.current.getRootNode() as ShadowRoot).querySelector(
          "[role=dialog],[role=listbox],[role=menu]",
        )
      ) {
        e.preventDefault();
        ref.current.focus();
        ref.current.select();
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  return (
    <search className="quick">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim().length < 3) invalid("Введите хотя бы 3 символа");
          else navigate("/search/" + encodeURIComponent(q.trim()));
        }}
      >
        <Field data-invalid={!!error}>
          <Query
            quick
            label="Поиск раздач"
            value={q}
            inputRef={ref}
            onChange={(s) => {
              set(s);
              invalid("");
            }}
            placeholder="Поиск раздач…"
            error={error}
          >
            <Hint label="Расширенный поиск" side="bottom">
              <InputGroupButton
                size="icon-xs"
                nativeButton={false}
                render={<a href="/search/" />}

                aria-label="Расширенный поиск"
              >
                <SlidersHorizontal />
              </InputGroupButton>
            </Hint>
          </Query>
          {error && <FieldError role="alert">{error}</FieldError>}
        </Field>
      </form>
    </search>
  );
}
const choices = [
  { value: "0", label: "Все категории" },
  ...categories.map(([id, , label]) => ({ value: String(id), label })),
];
export function CategoryBox({ value, update }: ChoiceProps) {
  const id = useId();
  return (
    <Field>
      <FieldLabel id={id}>Категория</FieldLabel>
      <Combobox
        items={choices}
        value={choices.find((c) => c.value === value) || choices[0]}
        onValueChange={(v) => update(v?.value || "0")}
        autoHighlight
        modal={false}
      >
        <ComboboxTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
            />
          }
          aria-labelledby={id}
        >
          <ComboboxValue />
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput
            aria-label="Найти категорию"
            placeholder="Найти категорию…"
            showTrigger={false}
          />
          <ComboboxEmpty>Категория не найдена</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
export function Choice({
  label,
  options,
  value,
  update,
}: ChoiceProps & { label: string; options: Record<string, string> }) {
  const id = useId();
  return (
    <Field>
      <FieldLabel id={id}>{label}</FieldLabel>
      <Select
        modal={false}
        items={options}
        value={String(value)}
        onValueChange={(v) => v != null && update(v)}
      >
        <SelectTrigger aria-labelledby={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="start">
          <SelectGroup>
            {Object.entries<string>(options).map(([v, name]) => (
              <SelectItem key={v} value={v}>
                {name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}
export function Order({ value, update }: ChoiceProps) {
  return (
    <Field>
      <FieldLabel>Порядок</FieldLabel>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          render={
            <Button type="button" variant="outline" className="justify-start" />
          }
          aria-label="Порядок сортировки"
        >
          {value === "1" ? (
            <ArrowUp data-icon="inline-start" />
          ) : (
            <ArrowDown data-icon="inline-start" />
          )}
          {value === "1" ? "По возрастанию" : "По убыванию"}
          <ChevronDown data-icon="inline-end" className="ms-auto" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuRadioGroup value={value} onValueChange={update}>
              {[
                ["0", "По убыванию"],
                ["1", "По возрастанию"],
              ].map(([v, text]) => (
                <DropdownMenuRadioItem value={v} key={v}>
                  {text}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Field>
  );
}
function DatePicker({
  label,
  value,
  update,
}: {
  label: string;
  value: Date;
  update: (d: Date) => void;
}) {
  const [open, set] = useState(false);
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Popover open={open} onOpenChange={set}>
        <PopoverTrigger
          aria-label={
            label + " " + (parseStamp(fromDate(value))?.label || "Любая дата")
          }
          render={
            <Button type="button" variant="outline" className="justify-start" />
          }
        >
          <CalendarDays data-icon="inline-start" />
          {parseStamp(fromDate(value))?.label || "Любая дата"}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            locale={ru}
            defaultMonth={value}
            selected={value}
            onSelect={(v) => {
              update(v);
              set(false);
            }}
          />
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              update(undefined);
              set(false);
            }}
          >
            Очистить дату
          </Button>
        </PopoverContent>
      </Popover>
    </Field>
  );
}
export function Advanced({ page }: { page: TrackerPage }) {
  const [v, set] = useState(() => readOptions(page)),
    [error, invalid] = useState("");
  const change =
    <K extends keyof SearchOptions>(k: K) =>
    (x: SearchOptions[K]) => {
      set((prev) => ({ ...prev, [k]: x }));
      invalid("");
    };
  const opts = { ...sortLabels };
  if (!v.search) delete opts[10];
  return (
    <form
      className="advanced"
      aria-label={v.search ? "Расширенный поиск" : "Фильтры каталога"}
      onSubmit={(e) => {
        e.preventDefault();
        const issue = queryError(v);
        invalid(issue);
        if (!issue) navigate(buildURL(v));
      }}
    >
      <Card>
        <CardContent>
          <FieldGroup className="form-grid">
            {v.search && (
              <Field className="col-span-full" data-invalid={!!error}>
                <FieldLabel>Поисковый запрос</FieldLabel>
                <Query
                  label="Поисковый запрос"
                  value={v.query}
                  onChange={change("query")}
                  error={error}
                  placeholder="Название, год или формат"
                />
                {error ? (
                  <FieldError role="alert">{error}</FieldError>
                ) : (
                  <FieldDescription>Минимум 3 символа</FieldDescription>
                )}
              </Field>
            )}
            <CategoryBox value={v.category} update={change("category")} />
            {v.search ? (
              <>
                <Choice
                  label="Совпадение"
                  options={matchLabels}
                  value={v.method}
                  update={change("method")}
                />
                <Choice
                  label="Где искать"
                  options={scopeLabels}
                  value={v.scope}
                  update={change("scope")}
                />
              </>
            ) : (
              <>
                <DatePicker
                  label="С даты"
                  value={v.start}
                  update={change("start")}
                />
                <DatePicker
                  label="До даты"
                  value={v.end}
                  update={change("end")}
                />
              </>
            )}
            <Choice
              label="Сортировка"
              value={v.sort}
              options={opts}
              update={change("sort")}
            />
            <Order value={v.dir} update={change("dir")} />
            {!v.search && error && (
              <FieldError className="col-span-full" role="alert">
                {error}
              </FieldError>
            )}
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex flex-wrap justify-end gap-2">
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              set({
                ...v,
                category: "0",
                method: "0",
                query: "",
                scope: "0",
                dir: "0",
                sort: "0",
                start: undefined,
                end: undefined,
              });
              invalid("");
            }}
          >
            Сбросить
          </Button>
          <Button type="submit">
            {v.search ? (
              <>
                <Search data-icon="inline-start" />
                Найти раздачи
              </>
            ) : (
              "Показать раздачи"
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
const pageSort = {
  original: "Как на сайте",
  time: "Дата",
  bytes: "Размер",
  name: "Название",
  seeds: "Сиды",
  leeches: "Личи",
};
export function LocalFilters({
  groups,
  filter,
  setFilter,
  sort,
  setSort,
  count,
  mode,
}: {
  groups: TrackerPage["groups"];
  filter: typeof defaults;
  setFilter: (value: typeof defaults) => void;
  sort: typeof original;
  setSort: (value: typeof original) => void;
  count: number;
  mode?: string;
}) {
  const kinds = React.useMemo(
    () =>
      Object.fromEntries([
        ["all", "Все типы"],
        ...[
          ...new Set<keyof typeof types>(
            groups.flatMap((g) => g.rows.map((r) => r.type)),
          ),
        ].map((k) => [k, types[k][1]]),
      ]),
    [groups],
  );
  return (
    <Card size="sm">
      <CardContent>
        <FieldGroup className="form-grid">
          <Field>
            <FieldLabel>Название</FieldLabel>
            <Query
              label="Название на странице"
              value={filter.text}
              onChange={(text) => setFilter({ ...filter, text })}
              placeholder="Найти на странице"
            />
          </Field>
          <Choice
            label="Тип раздачи"
            value={filter.kind || "all"}
            update={(s) => setFilter({ ...filter, kind: s === "all" ? "" : s })}
            options={kinds}
          />
          <Choice
            label="Сортировка"
            value={sort.key || "original"}
            options={pageSort}
            update={(s) =>
              setSort(
                s === "original"
                  ? original
                  : { key: s, dir: s === "name" ? 1 : -1 },
              )
            }
          />
          {sort.key && (
            <Order
              value={sort.dir === 1 ? "1" : "0"}
              update={(s) => setSort({ ...sort, dir: s === "1" ? 1 : -1 })}
            />
          )}
          <Setting
            label="Только с сидами"
            value={filter.alive}
            update={(alive) => setFilter({ ...filter, alive })}
          />
        </FieldGroup>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-3">
        <span role="status" className="caption">
          Показано {count} из {groups.reduce((n, g) => n + g.rows.length, 0)}
        </span>
        {mode && (
          <Button
            size="sm"
            variant="link"
            nativeButton={false}
            render={<a href={mode} />}
          >
            {groups.length > 1 ? "Общим списком" : "По категориям"}
          </Button>
        )}
        <Button
          size="sm"
          className="ms-auto"
          variant="ghost"
          onClick={() => {
            setFilter(defaults);
            setSort(original);
          }}
        >
          <RotateCcw data-icon="inline-start" />
          Сбросить
        </Button>
      </CardFooter>
    </Card>
  );
}

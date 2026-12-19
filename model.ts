import { categories } from "./data";
export const byName = new Intl.Collator("ru", {
  numeric: true,
  sensitivity: "base",
});
export const defaults = { kind: "", alive: false, text: "" };
export const original = { key: "", dir: -1 };
export function filterGroups<
  R extends { name: string; type: string; seeds: number },
  G extends { rows: R[] },
>(groups: G[], filter: typeof defaults, sort: typeof original): G[] {
  const q = filter.text.trim().toLocaleLowerCase("ru");
  if (!q && !filter.kind && !filter.alive && !sort.key) return groups;
  return groups
    .map((g) => {
      const rows = g.rows.filter(
        (r) =>
          (!filter.alive || r.seeds > 0) &&
          (!filter.kind || r.type === filter.kind) &&
          (!q || r.name.toLocaleLowerCase("ru").includes(q)),
      );
      if (sort.key)
        rows.sort(
          (a, b) =>
            sort.dir *
            (sort.key === "name"
              ? byName.compare(a.name, b.name)
              : Number(Reflect.get(a, sort.key)) -
                Number(Reflect.get(b, sort.key))),
        );
      return { ...g, rows };
    })
    .filter((g) => g.rows.length);
}
export const sortLabels = {
  0: "Дата добавления",
  2: "Сиды",
  4: "Личи",
  6: "Название",
  8: "Размер",
  10: "Релевантность",
};
export const matchLabels = {
  0: "Точная фраза",
  1: "Все слова",
  2: "Любое слово",
  3: "Логическое выражение",
};
export const scopeLabels = { 0: "В названии", 1: "В названии и описании" };
export const fromDate = (date: Date) => {
  if (!date) return "";
  return [date.getDate(), date.getMonth() + 1, date.getFullYear()]
    .map((n) => String(n).padStart(2, "0"))
    .join(".");
};
export function toDate(text: string) {
  const m = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(text);
  if (!m) return;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  if (fromDate(d) === text) return d;
}
export function readOptions(page: {
  filter?: Element;
  path: string;
  search?: string;
  category?: readonly [number, ...unknown[]];
}) {
  const get = (id: string) =>
    page.filter?.querySelector<HTMLInputElement>("#" + id)?.value;
  const parts = page.path.split("/");
  const search = page.search != null;
  const param = parts[1] === "search" && parts.length >= 7 ? parts[4] : null;
  const [sort, start, end] = (
    param || parts[1] === "browse" ? parts[5] || "" : ""
  ).split(";");
  const index = Number(sort || get("sort_id") || 0);
  return {
    search,
    query: page.search || "",
    category: String(page.category?.[0] || get("category_id") || 0),
    method: param?.[0] || get("search_method") || "0",
    scope: param?.[1] || (parts[1] === "tag" ? "1" : get("search_in")) || "0",
    sort: String(index - (index % 2)),
    dir: sort
      ? String(index % 2)
      : page.filter?.querySelector<HTMLInputElement>("[name=s_ad]:checked")
          ?.value || "0",
    user: parts[1] === "browse" && /^\d+$/.test(parts[4]) ? parts[4] : "0",
    start: toDate(start || get("datepicker1")),
    end: toDate(end || get("datepicker2")),
  };
}
export function queryError(v: ReturnType<typeof readOptions>) {
  if (v.search && v.query.trim().length < 3) return "Введите хотя бы 3 символа";
  if (!v.search && v.start && v.end && v.start > v.end)
    return "Дата начала должна быть не позже даты окончания";
  return "";
}
export function buildURL(v: ReturnType<typeof readOptions>) {
  const order = Number(v.sort) + Number(v.dir);
  if (v.search)
    return (
      "/search/0/" +
      v.category +
      "/" +
      v.method +
      v.scope +
      "0/" +
      order +
      "/" +
      encodeURIComponent(v.query.trim().replaceAll("&", "AND"))
    );
  const dates =
    v.start || v.end ? ";" + fromDate(v.start) + ";" + fromDate(v.end) : "";
  return "/browse/0/" + v.category + "/" + v.user + "/" + order + dates;
}
export function catalog(content: Element) {
  const rows = categories.map(([id, slug, label, kind]) => ({
    id,
    label,
    kind,
    href: "/" + slug,
    items: [] as { label: string; href: string; group: string }[],
  }));
  const extra = [];
  for (const h of content.querySelectorAll(":scope > h2")) {
    const next = h.nextElementSibling;
    if (!next?.matches("h3")) continue;
    const destination = h.querySelector("a")?.pathname;
    const category = rows.find((c) => c.href === destination);
    const items = category?.items || [];
    let group = "";
    for (const node of next.childNodes) {
      if (node.nodeType === 3 && node.textContent.trim())
        group = node.textContent.trim().replace(/:$/, "");
      if (
        !(node instanceof HTMLAnchorElement) ||
        !node.hasAttribute("href") ||
        node.origin !== location.origin
      )
        continue;
      const href = node.pathname + node.search + node.hash;
      let label = node.textContent.trim();
      if (!label) {
        try {
          label = decodeURIComponent(node.pathname.split("/").pop());
        } catch {
          label = node.pathname;
        }
      }
      if (label) items.push({ label, href, group });
    }
    if (!category && items.length)
      extra.push({
        label: items[0].href.startsWith("/browse/") ? "Авторы" : "Релиз-группы",
        items,
      });
  }
  return { rows, extra };
}

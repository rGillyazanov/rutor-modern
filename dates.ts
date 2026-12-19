// Rutor supplies wall-clock times without timezone offsets. Preserve them.
const short = "янв фев мар апр май июн июл авг сен окт ноя дек".split(" ");
const months =
  "января февраля марта апреля мая июня июля августа сентября октября ноября декабря".split(
    " ",
  );
export function parseStamp(value: string) {
  const match = value
    ?.trim()
    .toLowerCase()
    .match(
      /^(\d{1,2})[-. ](\d{1,2}|[а-яё]+)\.?([- .](\d{4}|\d{2}))?(?:[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?(?:\s*\(.*\))?$/u,
    );
  if (!match) return null;
  const [, d, m, , y, h, min, sec] = match;
  const day = +d,
    month = Number(m) || short.indexOf(m === "мая" ? "май" : m.slice(0, 3)) + 1;
  const year = y ? (y.length === 2 ? 2000 : 0) + Number(y) : null;
  if (
    !month ||
    month > 12 ||
    !day ||
    day > new Date(Date.UTC(year || 2000, month, 0)).getUTCDate() ||
    +h > 23 ||
    +min > 59 ||
    +sec > 59
  )
    return null;
  const pad = (n: number | string) => String(n).padStart(2, "0");
  const clock = h ? " " + pad(h) + ":" + min : "";
  const date =
    day +
    " " +
    (month === 5 ? "мая" : short[month - 1]) +
    (year ? " " + year : "");
  const full =
    day +
    " " +
    months[month - 1] +
    (year ? " " + year : "") +
    clock +
    (sec ? ":" + sec : "");
  return {
    label: date + (clock ? "," : "") + clock,
    full,
    iso:
      (year ? year + "-" : "") +
      pad(month) +
      "-" +
      pad(day) +
      (year && h ? "T" + clock.trim() + (sec ? ":" + sec : "") : ""),
    time: year
      ? Date.UTC(year, month - 1, day, +h || 0, +min || 0, +sec || 0)
      : 0,
  };
}

import type { GuideGroup } from "../data";
import type { Picture } from "../media";
type SpoilerProps = { raw: string; label: string };
type InlineAlbum = { positions: Map<Element, number>; items: Picture[] };
type Portal = SpoilerProps & {
  wrap: Element;
  mount: HTMLDivElement;
  root: ShadowRoot;
};
import { Preview, useGallery } from "./gallery";
import { resolveImage, inlineScreen } from "../media";
import { parseBody, readReport, compactProse } from "../report";
import React, { useState, useLayoutEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Button,
  ItemGroup,
  Item,
  ItemTitle,
  ItemContent,
} from "./index";
import {
  Check,
  Copy,
  ChevronRight,
  BookOpen,
  ArrowUpFromLine,
  ArrowDownToLine,
} from "lucide-react";

function safeLink(value: string) {
  if (!value) return;
  try {
    const u = new URL(value, location.href);
    if (u.protocol === "https:" || u.protocol === "http:") return u.href;
  } catch {}
}
// Spoilers are immutable source documents. Order is stable, and repeated lines have no IDs.
// Copy only display elements into React, leaving site scripts, styles and event handlers behind.
function renderBody(node: ParentNode, album: InlineAlbum): React.ReactNode {
  return Array.from(node.childNodes, (n, i) => {
    if (n.nodeType === 3) return n.nodeValue;
    if (!(n instanceof Element)) return null;
    const tag = n.localName;
    if (album?.positions.has(n))
      return (
        <Preview key={i} items={album.items} index={album.positions.get(n)} />
      );
    if (
      !tag ||
      ["script", "style", "iframe", "object", "embed", "template"].includes(tag)
    )
      return null;
    if (tag === "br") return <br key={i} />;
    if (tag === "img") {
      const src = safeLink(n.getAttribute("src"));
      return src ? (
        <img
          key={i}
          loading="lazy"
          src={src}
          alt={n.getAttribute("alt") || ""}
        />
      ) : null;
    }
    if (n.matches(".hidewrap")) {
      const sub = n.querySelector<HTMLTextAreaElement>(".hidearea");
      if (sub)
        return (
          <Spoiler
            key={i}
            label={n.querySelector(".hidehead")?.textContent || "Подробнее"}
            raw={sub.value}
          />
        );
    }
    const children = renderBody(n, album);
    if (tag === "a") {
      const url = safeLink(n.getAttribute("href"));
      if (url)
        return (
          <a key={i} href={url}>
            {children}
          </a>
        );
    }
    return React.createElement(
      [
        "b",
        "strong",
        "i",
        "p",
        "em",
        "ul",
        "ol",
        "li",
        "pre",
        "code",
        "blockquote",
        "div",
        "table",
        "tbody",
        "tr",
        "td",
        "th",
        "hr",
      ].includes(tag)
        ? tag
        : React.Fragment,
      { key: i },
      tag === "hr" ? undefined : children,
    );
  });
}
function Report({ report }: { report: ReturnType<typeof readReport> }) {
  const [state, set] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report.plain);
      set("Скопировано");
    } catch {
      set("Выделите текст вручную");
    }
  };
  return (
    <div className="media-report">
      <div className="report-actions">
        <Button size="sm" variant="outline" onClick={copy}>
          {state === "Скопировано" ? <Check /> : <Copy />}
          <span aria-live="polite">{state || "Копировать отчёт"}</span>
        </Button>
      </div>
      {report.groups.map(({ name, fields }, index) => (
        <section key={index}>
          {name && <h3>{name}</h3>}
          <dl>
            {fields.map(([key, value], i) => (
              <div key={i}>
                {key && <dt>{key}</dt>}
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
function Body({ raw, label }: SpoilerProps) {
  const report = useMemo(() => readReport(raw), [raw]);
  if (
    /media\s*info|медиаинфо|bdinfo/i.test(label) ||
    report.groups.some((g) => g.fields.filter(([k]) => k).length >= 5)
  )
    return <Report report={report} />;

  const doc = parseBody(raw);
  compactProse(doc);
  const screenshots =
    /скрин|кадр|screenshot|постер|сравнени|фотограф|обложк/i.test(label);
  const album: InlineAlbum = { positions: new Map(), items: [] };
  for (const img of doc.querySelectorAll<HTMLImageElement>("img[src]")) {
    if (img.closest(".hidewrap") || (!screenshots && !inlineScreen(img)))
      continue;
    const link = img.closest("a");
    const item = resolveImage(
      img.getAttribute("src"),
      link?.getAttribute("href"),
    );
    if (!item) continue;
    album.positions.set(link || img, album.items.length);
    album.items.push(item);
  }
  const onlyImages = album.items.length && !doc.textContent.trim();
  if (onlyImages)
    return (
      <div className="screen-grid">
        {album.items.map((_, i) => (
          <Preview key={i} items={album.items} index={i} />
        ))}
      </div>
    );
  return <div className="spoiler-prose">{renderBody(doc, album)}</div>;
}
function Spoiler({ label, raw }: SpoilerProps) {
  return (
    <Accordion className="spoiler">
      <AccordionItem value="body">
        <AccordionTrigger>{label.replace(/:$/, "")}</AccordionTrigger>
        <AccordionContent>
          <Body raw={raw} label={label} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
// Separate portals keep each accordion at the exact position of the original spoiler.
export function RichSlot({ name }: { name: string }) {
  const slot = useRef<HTMLSlotElement>(null);
  const open = useGallery();
  const [portals, set] = useState<Portal[]>([]);
  useLayoutEffect(() => {
    const source = slot.current
      .assignedElements()
      .find((el) => el.slot === name);
    if (!source) return;
    const found: Portal[] = [];
    for (const wrap of source.querySelectorAll(".hidewrap")) {
      const area = wrap.querySelector<HTMLTextAreaElement>(
        ":scope > textarea.hidearea",
      );
      const head = wrap.querySelector(":scope > .hidehead");
      if (!area || !head || wrap.closest("[data-rm-hidden]")) continue;
      const mount = document.createElement("div");
      mount.className = "rm-accordion";
      const root = mount.attachShadow({ mode: "open" });
      root.adoptedStyleSheets = (
        slot.current.getRootNode() as ShadowRoot
      ).adoptedStyleSheets;
      wrap.before(mount);
      wrap.setAttribute("data-rm-hidden", "");
      found.push({
        wrap,
        mount,
        root,
        label: head.textContent.trim() || "Подробнее",
        raw: area.value,
      });
    }

    const images = Array.from(
      (source as Element).querySelectorAll<HTMLImageElement>(
        "a[href] img[src]",
      ),
    ).filter(inlineScreen);
    const items = images.map((img) =>
      resolveImage(img.src, img.closest("a").href),
    );
    const handle = (e: Event) => {
      if (!(e instanceof MouseEvent) || !(e.target instanceof Element)) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const link = e.target.closest("a");
      if (!link) return;
      const i = images.indexOf(link.querySelector("img"));
      if (i < 0 || !items[i]) return;
      e.preventDefault();
      e.stopPropagation();
      open(items, i, "Скриншоты", link);
    };
    if (images.length) source.addEventListener("click", handle, true);
    if (found.length) set(found);

    return () => {
      source.removeEventListener("click", handle, true);
      found.forEach(({ mount, wrap }) => {
        mount.remove();
        wrap.removeAttribute("data-rm-hidden");
      });
    };
  }, [name, open]);
  return (
    <>
      <slot ref={slot} name={name} />
      {portals.map(({ root, label, raw }, i) =>
        createPortal(<Spoiler label={label} raw={raw} />, root, String(i)),
      )}
    </>
  );
}
export function Guide({ groups }: { groups: GuideGroup[] }) {
  return (
    <div className="reader-guide">
      {groups.map(({ title, links }, i) => {
        const Icon =
          [BookOpen, ArrowUpFromLine, ArrowDownToLine][i] || BookOpen;
        return (
          <section key={title}>
            <h3>
              <Icon />
              {title}
            </h3>
            <ItemGroup>
              {links.map((link) => (
                <Item key={link.href} size="xs" render={<a href={link.href} />}>
                  <ItemContent>
                    <ItemTitle>{link.title}</ItemTitle>
                  </ItemContent>
                  <ChevronRight />
                </Item>
              ))}
            </ItemGroup>
          </section>
        );
      })}
    </div>
  );
}

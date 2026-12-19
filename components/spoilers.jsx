import { parseBody, readReport } from "../report";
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

function safeLink(value) {
  if (!value) return;
  try {
    const u = new URL(value, location.href);
    if (u.protocol === "https:" || u.protocol === "http:") return u.href;
  } catch {}
}
// Copy only display elements into React, leaving site scripts, styles and event handlers behind.
function renderBody(node) {
  return Array.from(node.childNodes, (n, i) => {
    if (n.nodeType === 3) return n.nodeValue;
    const tag = n.localName;
    if (
      !tag ||
      ["script", "style", "iframe", "object", "embed", "template"].includes(tag)
    )
      return null;
    if (tag === "br") return <br key={i} />;
    if (tag === "img") {
      const src = safeLink(n.getAttribute("src"));
      return src ? (
        <img key={i} loading="lazy" src={src} alt={n.alt || ""} />
      ) : null;
    }
    if (n.matches(".hidewrap")) {
      const sub = n.querySelector(".hidearea");
      if (sub)
        return (
          <Spoiler
            key={i}
            label={n.querySelector(".hidehead")?.textContent || "Подробнее"}
            raw={sub.value}
          />
        );
    }
    const children = renderBody(n);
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
function Report({ report }) {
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
function Body({ raw, label }) {
  const report = useMemo(() => readReport(raw), [raw]);
  if (
    /media\s*info|медиаинфо|bdinfo/i.test(label) ||
    report.groups.some((g) => g.fields.filter(([k]) => k).length >= 5)
  )
    return <Report report={report} />;
  return <div className="spoiler-prose">{renderBody(parseBody(raw))}</div>;
}
function Spoiler({ label, raw }) {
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
export function RichSlot({ name }) {
  const slot = useRef(null);
  const [portals, set] = useState([]);
  useLayoutEffect(() => {
    const source = slot.current.assignedElements()[0];
    if (!source) return;
    const found = [];
    for (const wrap of source.querySelectorAll(".hidewrap")) {
      const area = wrap.querySelector(":scope > textarea.hidearea");
      const head = wrap.querySelector(":scope > .hidehead");
      if (!area || !head || wrap.closest("[data-rm-hidden]")) continue;
      const mount = document.createElement("div");
      mount.className = "rm-accordion";
      const root = mount.attachShadow({ mode: "open" });
      root.adoptedStyleSheets = slot.current.getRootNode().adoptedStyleSheets;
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
    if (found.length) set(found);
    return () =>
      found.forEach(({ mount, wrap }) => {
        mount.remove();
        wrap.removeAttribute("data-rm-hidden");
      });
  }, [name]);
  return (
    <>
      <slot ref={slot} name={name} />
      {portals.map(({ root, label, raw }, i) =>
        createPortal(<Spoiler label={label} raw={raw} />, root, String(i)),
      )}
    </>
  );
}
export function Guide({ groups }) {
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

import type { DomBridge } from "@/core/site/types/dom-bridge.types";
import { readText } from "@/core/site/services/read-text";
export function alignDescription(description: Element, bridge: DomBridge) {
  const { hide } = bridge;
  for (const node of description.querySelectorAll(
    "b,u,strong,span,font,h2,h3,p,center"
  )) {
    if (
      !/^информация о фильме\s*:?$/i.test(readText(node)) ||
      node.querySelector("img")
    )
      continue;
    hide(node);
    const next = node.nextElementSibling;
    if (next?.matches("br")) hide(next);
  }
  for (const img of description.querySelectorAll<HTMLImageElement>(
    "img[src]"
  )) {
    const align = () => {
      if (
        img.naturalWidth > 0 &&
        img.naturalWidth <= 36 &&
        img.naturalHeight <= 26
      )
        bridge.setAttribute(img, "data-rm-inline");
    };
    if (img.complete) align();
    else
      img.addEventListener("load", align, {
        once: true,
        signal: bridge.signal,
      });
  }
}

import { useLayoutEffect, useRef, useState } from "react";
import type { JSX } from "react";
import { createPortal } from "react-dom";

import { isScreenshot } from "@/core/media/is-screenshot";
import { resolveImage } from "@/core/media/resolve-image";
import type { RichSlotProps } from "@/features/release/components/RichSlot/types/rich-slot-props.types";
import { Spoiler } from "@/features/release/components/Spoiler";
import { useGallery } from "@/features/release/gallery/hooks/use-gallery";
import { findRedundantSpacing } from "@/features/release/lib/find-redundant-spacing";
import type { SpoilerPortal } from "@/features/release/types/spoiler-portal.types";

// Separate portals keep each accordion at the exact position of the original spoiler.
export function RichSlot({ name }: RichSlotProps): JSX.Element {
  const slot = useRef<HTMLSlotElement>(null);
  const open = useGallery();
  const [portals, setPortals] = useState<SpoilerPortal[]>([]);

  useLayoutEffect(() => {
    const source = slot.current
      .assignedElements()
      .find((element) => element.slot === name);

    if (!source) {
      return;
    }

    const found: SpoilerPortal[] = [];

    for (const wrap of source.querySelectorAll(".hidewrap")) {
      const area = wrap.querySelector<HTMLTextAreaElement>(
        ":scope > textarea.hidearea"
      );
      const head = wrap.querySelector(":scope > .hidehead");

      if (!area || !head || wrap.closest("[data-rm-hidden]")) {
        continue;
      }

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

    const spacing = findRedundantSpacing(source);

    for (const element of spacing) {
      element.setAttribute("data-rm-hidden", "");
    }

    const images = Array.from(
      (source as Element).querySelectorAll<HTMLImageElement>("a[href] img[src]")
    ).filter(isScreenshot);
    const items = images.map((image) =>
      resolveImage(image.src, image.closest("a").href)
    );

    const handleImageClick = (event: Event): void => {
      if (
        !(event instanceof MouseEvent) ||
        !(event.target instanceof Element)
      ) {
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
        return;
      }

      const link = event.target.closest("a");

      if (!link) {
        return;
      }

      const index = images.indexOf(link.querySelector("img"));

      if (index < 0 || !items[index]) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      open(items, index, "Скриншоты", link);
    };

    if (images.length) {
      source.addEventListener("click", handleImageClick, true);
    }

    if (found.length) {
      setPortals(found);
    }

    return () => {
      source.removeEventListener("click", handleImageClick, true);

      for (const element of spacing) {
        element.removeAttribute("data-rm-hidden");
      }

      found.forEach(({ mount, wrap }) => {
        mount.remove();
        wrap.removeAttribute("data-rm-hidden");
      });
    };
  }, [name, open]);

  return (
    <>
      <slot
        ref={slot}
        name={name}
      />
      {portals.map(({ root, label, raw }, index) =>
        createPortal(
          <Spoiler
            label={label}
            raw={raw}
          />,
          root,
          String(index)
        )
      )}
    </>
  );
}

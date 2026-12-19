import React from "react";

import type { SpoilerProps } from "@/features/release/components/Spoiler/types/spoiler-props.types";
import { ScreenshotPreview } from "@/features/release/gallery/components/ScreenshotPreview";
import { getSafeLink } from "@/features/release/lib/get-safe-link";
import type { InlineAlbum } from "@/features/release/types/inline-album.types";

// Spoilers are immutable source documents. Order is stable, and repeated lines have no IDs.
// Copy only display elements into React, leaving site scripts, styles and event handlers behind.
export function renderSpoilerContent(
  node: ParentNode,
  album: InlineAlbum,
  NestedSpoiler: React.ComponentType<SpoilerProps>
): React.ReactNode {
  return Array.from(node.childNodes, (child, index) => {
    if (child.nodeType === 3) {
      return child.nodeValue;
    }

    if (!(child instanceof Element)) {
      return null;
    }

    const tag = child.localName;

    if (album?.positions.has(child)) {
      return (
        <ScreenshotPreview
          key={index}
          items={album.items}
          index={album.positions.get(child)}
        />
      );
    }

    if (
      !tag ||
      ["script", "style", "iframe", "object", "embed", "template"].includes(tag)
    ) {
      return null;
    }

    if (tag === "br") {
      return <br key={index} />;
    }

    if (tag === "img") {
      const src = getSafeLink(child.getAttribute("src"));

      return src ? (
        <img
          key={index}
          loading="lazy"
          src={src}
          alt={child.getAttribute("alt") || ""}
        />
      ) : null;
    }

    if (child.matches(".hidewrap")) {
      const content = child.querySelector<HTMLTextAreaElement>(".hidearea");

      if (content) {
        return (
          <NestedSpoiler
            key={index}
            label={child.querySelector(".hidehead")?.textContent || "Подробнее"}
            raw={content.value}
          />
        );
      }
    }

    const children = renderSpoilerContent(child, album, NestedSpoiler);

    if (tag === "a") {
      const url = getSafeLink(child.getAttribute("href"));

      if (url) {
        return (
          <a
            key={index}
            href={url}
          >
            {children}
          </a>
        );
      }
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
      { key: index },
      tag === "hr" ? undefined : children
    );
  });
}

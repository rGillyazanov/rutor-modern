import type { ReleaseDetails } from "@/core/models/types/release-details.types";
import { getLink } from "@/core/site/adapters/get-link";
import { readText } from "@/core/site/services/read-text";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function attachPoster(
  info: ReleaseDetails,
  description: Element,
  bridge: DomBridge
): void {
  const { hide } = bridge;
  const firstMedia = description.querySelector(":scope > :not(br)");
  const leadingImage = firstMedia?.matches("a,center")
    ? firstMedia.querySelector("img[src]")
    : firstMedia;
  const intro = readText(description).slice(0, 480);
  const sports = /вид спорта|дата эфира|команды:/i.test(intro);

  // The three crests in a match header belong together.
  if (
    sports &&
    firstMedia?.matches("img") &&
    firstMedia.nextElementSibling?.matches("img")
  ) {
    let crest: Element = firstMedia;

    while (crest?.matches("img")) {
      bridge.setAttribute(crest, "data-rm-crest");
      crest = crest.nextElementSibling;
    }

    return;
  }

  const poster =
    description.querySelector('img[style*="float"][src]') ||
    (leadingImage?.matches("img[src]:not([width]):not([height])") &&
    (sports ||
      /год выпуска|оригинальное название|режисс[её]р|исполнитель|жанр|версия программы|системные требования|платформа:/i.test(
        intro
      ))
      ? leadingImage
      : null);

  if (
    poster instanceof HTMLImageElement &&
    !poster.closest(".hidebody,.hidewrap") &&
    /^https?:/.test(poster.src)
  ) {
    info.poster = poster.src;
    info.posterLink = getLink(poster.closest("a"));
    hide(poster.closest("a") || poster);
  }
}

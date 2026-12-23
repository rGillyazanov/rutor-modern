import type { GuideGroup } from "@/core/models/types/guide-group.types";
import type { ReleaseDetails } from "@/core/models/types/release-details.types";
import { getLink } from "@/core/site/adapters/get-link";
import { readText } from "@/core/site/services/read-text";

export function readGuide(
  info: ReleaseDetails,
  description: Element,
  path: string
): void {
  if (/^\/torrent\/145012(?:\/|$)/.test(path)) {
    const guide: GuideGroup[] = [];

    for (const element of description.querySelectorAll(
      'img[src*="information.gif"],a[href]'
    )) {
      if (element.localName === "img") {
        const label = readText(element.nextElementSibling).replace(/:$/, "");

        guide.push({
          title: label.split(" и всё что")[0],
          links: [],
        });
      } else if (
        element instanceof HTMLAnchorElement &&
        guide.length &&
        getLink(element)
      ) {
        guide.at(-1).links.push({
          title: readText(element),
          href: /^(?:www\.)?rutor\.(?:info|is)$/i.test(element.hostname)
            ? element.pathname + element.search + element.hash
            : element.href,
        });
      }
    }

    if (
      guide.length === 3 &&
      guide.every((section) => section.title && section.links.length) &&
      guide.flatMap((section) => section.links).length ===
        description.querySelectorAll("a[href]").length
    ) {
      info.guide = guide;
    }
  }
}

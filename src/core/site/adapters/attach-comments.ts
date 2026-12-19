import type { CommentEntry } from "@/core/models/types/comment-entry.types";
import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { getLink } from "@/core/site/adapters/get-link";
import { readText } from "@/core/site/services/read-text";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function attachComments(page: TrackerPage, bridge: DomBridge): void {
  const { content } = page;
  const { move, hide } = bridge;
  const commentActions = content.querySelector("#cem");
  const commentTable =
    content.querySelector<HTMLTableElement>("#bolder>table") ||
    content.querySelector<HTMLTableElement>(":scope>table:has(tr.c_h)");

  if (commentTable || commentActions) {
    const messages: CommentEntry[] = [];

    for (const row of Array.from(commentTable?.rows || []).filter((tableRow) =>
      tableRow.classList.contains("c_h")
    )) {
      const body = row.nextElementSibling?.querySelector(".c_t");

      if (!body) {
        continue;
      }

      const title = row.previousElementSibling?.querySelector(
        'a[href*="/torrent/"]'
      );
      const id = row.querySelector("[id^=c_]")?.id;
      const author = readText(row.cells[0]);
      const position = messages.length;

      messages.push({
        id,
        title: readText(title),
        href: getLink(title),
        author,
        authorURL: getLink(row.cells[0]?.querySelector("a")),
        date: readText(row.cells[1]),
        rating: readText(row.cells[2]),
        extras:
          row.cells[3] &&
          move(row.cells[3], "actions" + position, true, "rm-actions"),
        body: move(body, "body" + position, true, "rm-message"),
      });
    }

    page.messages = messages;

    if (messages.length) {
      hide(commentTable);
    }

    const write = getLink(
      commentActions?.querySelector('a[href*="/comment/"]')
    );
    if (
      write &&
      new URL(write).origin === location.origin &&
      /^\/comment\/\d+\/?$/.test(new URL(write).pathname)
    ) {
      page.write = write;
      hide(commentActions);
    }
  }
}

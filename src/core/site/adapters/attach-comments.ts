import type { CommentEntry } from "@/core/models/types/comment-entry.types";
import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { getLink } from "@/core/site/adapters/get-link";
import { readText } from "@/core/site/services/read-text";
import { quoteComment } from "@/core/site/services/quote-comment";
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
      const tools = row.cells[3];
      const edit = tools?.querySelector<HTMLAnchorElement>(
        'a[href^="/comment.php?edit_comment="]'
      );
      const remove = tools?.querySelector<HTMLElement>(
        'a[onclick^="confirmation(" i]'
      );
      const pending = /^Комментарий проверяется[!.]/i.test(readText(body));
      const slot = move(body, "body" + position, true, "rm-message");

      messages.push({
        id,
        title: readText(title),
        href: getLink(title),
        author,
        authorURL: getLink(row.cells[0]?.querySelector("a")),
        date: readText(row.cells[1]),
        rating: readText(row.cells[2]).replace(/^Оценил(?:а)? на\s*:\s*/i, ""),
        pending,
        edit: edit?.getAttribute("href"),
        remove: remove && (() => remove.click()),
        quote: () =>
          quoteComment(
            document.querySelector('#rm-root [slot="' + slot + '"]'),
            author
          ),
        extras:
          !edit &&
          !remove &&
          tools &&
          move(tools, "actions" + position, true, "rm-actions"),
        body: slot,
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

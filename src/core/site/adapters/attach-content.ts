import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { attachComments } from "@/core/site/adapters/attach-comments";
import { attachDetails } from "@/core/site/adapters/attach-details";
import { attachForms } from "@/core/site/adapters/attach-forms";
import { attachListing } from "@/core/site/adapters/attach-listing";
import { createDomBridge } from "@/core/site/adapters/create-dom-bridge";
import { enableKeyboard } from "@/core/site/adapters/enable-keyboard";

// Keep site-owned rich text and event handlers in the light DOM. Each change has an inverse.
export function attachContent(page: TrackerPage, host: HTMLElement): void {
  const { content, path } = page;
  const bridge = createDomBridge(page, host);
  const { move, hide } = bridge;

  enableKeyboard(page, bridge);
  attachListing(page, bridge);
  attachForms(page, bridge);
  attachDetails(page, bridge);
  attachComments(page, bridge);

  if (page.info || page.messages) {
    content.querySelectorAll(":scope>br").forEach(hide);
  }

  if (path === "/jabber.php") {
    const frame = content.querySelector("iframe");

    page.chat = frame?.src;

    if (location.protocol === "https:" && page.chat?.startsWith("http:")) {
      hide(frame);
    }
  }

  move(document.getElementById("ws"), "site");
}

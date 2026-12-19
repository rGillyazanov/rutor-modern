import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { attachComments } from "@/core/site/adapters/attach-comments";
import { attachDetails } from "@/core/site/adapters/attach-details";
import { attachForms } from "@/core/site/adapters/attach-forms";
import { attachListing } from "@/core/site/adapters/attach-listing";
import { attachProfile } from "@/core/site/adapters/attach-profile";
import { attachUpload } from "@/core/site/adapters/attach-upload";
import { createDomBridge } from "@/core/site/adapters/create-dom-bridge";
import { enableKeyboard } from "@/core/site/adapters/enable-keyboard";
import { readBbExamples } from "@/core/site/services/read-bb-examples";

// Keep site-owned rich text and event handlers in the light DOM. Each change has an inverse.
export function attachContent(page: TrackerPage, host: HTMLElement): void {
  const { content, path } = page;
  const bridge = createDomBridge(page, host);
  const { move, hide } = bridge;

  if (path === "/bb.php") {
    const examples = readBbExamples(content, bridge);
    if (examples.length) {
      page.examples = examples;
      hide(content);
      return;
    }
  }

  enableKeyboard(page, bridge);
  if (path === "/upload.php") {
    attachUpload(page, bridge);
    if (page.upload) return;
  }
  attachListing(page, bridge);
  attachForms(page, bridge);
  // Moving the site's table resets the form owner of the comment fields.
  if (page.composer) return;
  attachDetails(page, bridge);
  attachComments(page, bridge);
  attachProfile(page, bridge);

  if (page.info || page.messages) {
    content.querySelectorAll(":scope>br").forEach(hide);
  }

  if (path === "/jabber.php") {
    hide(content);
    bridge.setAttribute(content.querySelector("iframe"), "src", "about:blank");
  }

  move(document.getElementById("ws"), "site");
}

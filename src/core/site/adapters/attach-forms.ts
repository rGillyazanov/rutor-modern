import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import { readCommentForm } from "@/core/site/services/read-comment-form";
import { readText } from "@/core/site/services/read-text";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function attachForms(page: TrackerPage, bridge: DomBridge): void {
  const { content } = page;
  const { hide } = bridge;
  page.composer = readCommentForm(page);
  if (page.composer) {
    hide(content);
    return;
  }

  const login = content.querySelector(
    ':scope>table:has(form[action*="users.php?login"])'
  );

  if (
    login &&
    login.querySelectorAll("form").length === 3 &&
    !login.querySelector("input[type=hidden],input[name*=captcha]")
  ) {
    page.auth = [...login.querySelectorAll("form")].map((form) => ({
      action: form.getAttribute("action"),
      method: form.method,
    }));

    if (
      new Set(page.auth.map((form) => form.action.split("?")[1])).size === 3 &&
      page.auth.every(
        (form) =>
          form.method === "post" &&
          /^\/?users\.php\?(login|register|recover1)$/.test(form.action)
      )
    ) {
      hide(login);
    } else {
      page.auth = null;
    }
  }

  const contact = content.querySelector('form[action="/advertise.php"]');

  if (
    contact &&
    contact.querySelectorAll("input,textarea,select").length === 4
  ) {
    page.contact = Array.from(contact.querySelectorAll("p")).map(readText);
    hide(contact);

    if (contact.previousElementSibling?.matches("b")) {
      hide(contact.previousElementSibling);
    }
  }
}

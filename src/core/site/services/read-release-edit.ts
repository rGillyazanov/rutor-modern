import type { ReleaseEdit } from "@/core/models/types/release-edit.types";
import { readText } from "@/core/site/services/read-text";

export function readReleaseEdit(content: Element): ReleaseEdit | undefined {
  const id = new URLSearchParams(location.search).get("edit");
  const category = content.querySelector<HTMLSelectElement>(
    "select#select_category"
  );
  const form = category?.form;
  if (
    !id ||
    !/^\d+$/.test(id) ||
    !form ||
    form.method !== "post" ||
    !URL.canParse(form.action) ||
    new URL(form.action).origin !== location.origin ||
    content.querySelector(".error,.captcha,[role=alert],[name*=captcha i]")
  )
    return;

  // Some Rutor forms are nested directly inside tables. Keep the form and all of
  // its original controls in place, including the hidden fields and submit name.
  const controls = [...form.elements];
  const fields = controls.filter(
    (node): node is HTMLInputElement =>
      node instanceof HTMLInputElement && ["text", "url"].includes(node.type)
  );
  const [title, ...others] = fields;
  const body = controls.find(
    (node): node is HTMLTextAreaElement => node instanceof HTMLTextAreaElement
  );
  const owner = controls.find((node): node is HTMLInputElement =>
    node.matches("input[type=checkbox]")
  );
  const submit = controls.find(
    (node): node is HTMLButtonElement | HTMLInputElement =>
      node.matches("input[type=submit],button[type=submit],button:not([type])")
  );
  if (
    !title ||
    !body ||
    !owner ||
    !submit ||
    (submit.hasAttribute("formaction") &&
      (!URL.canParse(submit.formAction) ||
        new URL(submit.formAction).origin !== location.origin)) ||
    (submit.hasAttribute("formmethod") && submit.formMethod !== "post") ||
    !category.options.length ||
    controls.some(
      (node) =>
        !fields.includes(node as HTMLInputElement) &&
        ![body, category, owner, submit].includes(node as HTMLInputElement) &&
        !node.matches(
          "input[type=hidden],input[type=button],button[type=button],fieldset"
        )
    ) ||
    [title, body, owner, category, submit].some((node) =>
      node.matches(":disabled,[readonly]")
    )
  )
    return;

  const extra = others.map((input) => ({
    input,
    label: readText(input.closest("tr")?.cells[0]) || input.name,
  }));
  const format = content.querySelector<HTMLAnchorElement>(
    'a[href$="#txt2format"]'
  );
  const details = Array.from(content.querySelectorAll("fieldset")).find(
    (field) =>
      /info-hash/i.test(readText(field)) &&
      !field.querySelector("input,textarea,select")
  );

  return {
    release: "/torrent/" + id,
    title,
    body,
    category,
    owner,
    submit,
    extra,
    format,
    details,
  };
}

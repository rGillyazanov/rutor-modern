import type { CommentForm } from "@/core/models/types/comment-form.types";
import type { TrackerPage } from "@/core/models/types/tracker-page.types";

export function readCommentForm({
  path,
  content,
  title,
}: Pick<TrackerPage, "path" | "content" | "title">): CommentForm | undefined {
  const id = path.match(/^\/comment\/(\d+)$/)?.[1];
  if (!id) return;
  const source =
    content.querySelector<HTMLTextAreaElement>("textarea#textarea1");
  const form = source?.form;
  if (
    !form ||
    source.disabled ||
    source.readOnly ||
    form.method !== "post" ||
    new URL(form.action).origin !== location.origin ||
    new URL(form.action).pathname.replace(/\/$/, "") !== path
  )
    return;

  // Rutor places <form> directly under <table>. Chrome associates the controls
  // with the form even though they are not its descendants.
  const controls = Array.from(form.elements);
  if (
    controls.some((control) =>
      control.matches(
        "select,textarea:not(#textarea1),input:not([type=hidden],[type=radio],[type=submit],[type=button])"
      )
    ) ||
    content.querySelector("[name*=captcha i],.captcha,[role=alert],.error")
  )
    return;
  const submit = controls.find(
    (element): element is HTMLButtonElement | HTMLInputElement =>
      element.matches(
        'input[type=submit],button[type=submit],button:not([type]),input[type=button][value="Комментировать"]'
      )
  );
  if (!submit || submit.disabled) return;
  const ratings = controls.filter((element): element is HTMLInputElement =>
    element.matches("input[type=radio]")
  );
  if (ratings.length && ratings.length !== 11) return;
  return {
    release: "/torrent/" + id,
    title: title.replace(/^Комментировать торрент\s*/i, ""),
    source,
    ratings,
    action: form.action,
  };
}

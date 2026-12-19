import { readCommentForm } from "@/core/site/services/read-comment-form";

export async function loadCommentForm(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal, credentials: "same-origin" });
  if (!response.ok) throw new Error("comment");
  const doc = new DOMParser().parseFromString(
    await response.text(),
    "text/html"
  );
  if (doc.querySelector('form[action*="users.php?login"]')) return "login";
  const content = doc.querySelector("#content") ?? doc.body;
  // DOMParser drops implicit form ownership for Rutor's table markup.
  const table = content.querySelector("form#form1")?.closest("table");
  for (const control of table?.querySelectorAll(
    "input,textarea,button,select"
  ) ?? []) {
    control.setAttribute("form", "form1");
  }
  return (
    readCommentForm({
      path: new URL(url).pathname.replace(/\/$/, ""),
      content,
      title: doc.title,
    }) ?? "unavailable"
  );
}

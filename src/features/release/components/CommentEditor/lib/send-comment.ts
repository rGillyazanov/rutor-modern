import type { CommentForm } from "@/core/models/types/comment-form.types";

export async function sendComment({
  source,
  action,
}: CommentForm): Promise<string> {
  const original = source.value;
  // Keep the tracker's pre-publication check. Do not retry a POST automatically.
  const response = await fetch("/filter.php", {
    method: "POST",
    body: new URLSearchParams({ ajax: original }),
    redirect: "error",
  });
  if (!response.ok) throw new Error("filter");
  const result = (await response.text()).trim();
  if (result === "0")
    return "Rutor отклонил текст. Проверьте ссылки и формулировки.";
  if (!result || result.startsWith("<")) throw new Error("filter");
  if (original !== source.value)
    return "Текст изменился. Проверьте его и отправьте ещё раз.";

  // Submit only data. Never copy scripts or inline handlers from the fetched page.
  const post = document.createElement("form");
  post.method = "post";
  post.action = action;
  post.hidden = true;
  for (const [name, value] of new FormData(source.form)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = String(value);
    post.append(input);
  }
  document.body.append(post);
  HTMLFormElement.prototype.submit.call(post);
  return "";
}

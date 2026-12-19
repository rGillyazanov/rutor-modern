import { isScreenshot } from "@/core/media/is-screenshot";

const reactions: Record<string, string> = {
  "thankyou.gif": "Спасибо",
  "thumbsup1.gif": "Нравится",
  "thumbsdown.gif": "Не нравится",
  "smile.gif": "Улыбка",
  "wink.gif": "Подмигивание",
  "crazy.gif": "Удивление",
};

export function imageLabel(image: HTMLImageElement): string {
  const title = image.title.trim();

  if (title) {
    return title;
  }

  const link = image.closest("a");

  if (link?.hostname) {
    return isScreenshot(image)
      ? "Открыть изображение"
      : "Перейти на " + link.hostname.replace(/^www\./, "");
  }

  if (image.src.includes("/smilies/")) {
    return reactions[image.src.split("/").at(-1)] ?? "Смайлик";
  }

  return "Иллюстрация";
}

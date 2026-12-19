import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import type { DomBridge } from "@/core/site/types/dom-bridge.types";

export function enableKeyboard(page: TrackerPage, bridge: DomBridge): void {
  const { content } = page;
  const { setAttribute, signal } = bridge;

  for (const trigger of content.querySelectorAll<HTMLElement>(
    ".hidehead[onclick],.fake_link[onclick],span.button[onclick]"
  )) {
    setAttribute(trigger, "tabindex", "0");
    setAttribute(trigger, "role", "button");

    if (trigger.classList.contains("hidehead")) {
      setAttribute(
        trigger,
        "aria-expanded",
        (trigger.nextElementSibling as HTMLElement)?.style.display === "block"
          ? "true"
          : "false"
      );
      trigger.addEventListener(
        "click",
        () =>
          queueMicrotask(() => {
            if (!signal.aborted) {
              trigger.setAttribute(
                "aria-expanded",
                String(
                  (trigger.nextElementSibling as HTMLElement)?.style.display ===
                    "block"
                )
              );
            }
          }),
        { signal }
      );
    }

    trigger.addEventListener(
      "keydown",
      (event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          trigger.click();
        }
      },
      { signal }
    );
  }
}

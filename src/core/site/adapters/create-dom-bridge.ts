import type { DomBridge } from "@/core/site/types/dom-bridge.types";
import type { TrackerPage } from "@/core/models/types/tracker-page.types";

export function createDomBridge(
  page: TrackerPage,
  host: HTMLElement
): DomBridge {
  const undo: Array<() => void> = [];
  const controller = new AbortController();
  const signal = controller.signal;

  const setAttribute = (element: Element, name: string, value = ""): void => {
    if (!element) {
      return;
    }

    const previousValue = element.getAttribute(name);

    element.setAttribute(name, value);
    undo.push(() =>
      previousValue === null
        ? element.removeAttribute(name)
        : element.setAttribute(name, previousValue)
    );
  };

  const hide = (element: Element): void =>
    setAttribute(element, "data-rm-hidden");

  const markBrokenImage = (element: EventTarget): void => {
    if (
      element instanceof HTMLImageElement &&
      element.complete &&
      !element.naturalWidth &&
      !element.alt
    ) {
      element.setAttribute("data-broken", "");
      undo.push(() => element.removeAttribute("data-broken"));
    }
  };

  host.addEventListener("error", (event) => markBrokenImage(event.target), {
    capture: true,
    signal,
  });

  const move = (
    element: Element,
    slot: string,
    onlyChildren = false,
    className = ""
  ): string | undefined => {
    if (!element) {
      return;
    }

    if (onlyChildren) {
      const wrapper = document.createElement("div");

      wrapper.className = "typeset rm-prose " + className;
      wrapper.slot = slot;
      wrapper.append(...element.childNodes);
      wrapper.querySelectorAll("img[src]").forEach(markBrokenImage);
      host.append(wrapper);
      undo.push(() => {
        element.append(...wrapper.childNodes);
        wrapper.remove();
      });
    } else {
      const placeholder = document.createComment("rutor-modern");

      element.replaceWith(placeholder);
      setAttribute(element, "slot", slot);
      host.append(element);
      undo.push(() => placeholder.replaceWith(element));
    }

    return slot;
  };

  page.detach = () => {
    controller.abort();
    undo.reverse().forEach((restore) => {
      restore();
    });
  };

  return {
    setAttribute,
    hide,
    move,
    signal,
  };
}

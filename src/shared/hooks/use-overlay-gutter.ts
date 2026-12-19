import { useLayoutEffect } from "react";

// Base UI reserves the scrollbar gutter during scroll lock. Reserve that width
// on the page content instead so a fixed backdrop can cover the entire viewport.
let owners = 0;

export function useOverlayGutter(): void {
  useLayoutEffect(() => {
    const root = document.documentElement;

    if (owners++ === 0) {
      const gutter = Math.max(0, innerWidth - root.clientWidth);

      root.style.setProperty("--rm-gutter", gutter + "px");
      root.setAttribute("data-rm-overlay", "");
    }

    return () => {
      if (--owners === 0) {
        root.removeAttribute("data-rm-overlay");
        root.style.removeProperty("--rm-gutter");
      }
    };
  }, []);
}

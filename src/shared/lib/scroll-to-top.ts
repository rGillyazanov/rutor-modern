import { animate } from "motion";

let scrolling: ReturnType<typeof animate> | undefined;

export function scrollToTop(): void {
  scrolling?.stop();

  const from = window.scrollY;

  const move = (top: number) =>
    window.scrollTo({
      top,
      behavior: "instant",
    });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !from) {
    move(0);

    return;
  }

  // The virtualizer can interrupt browser smooth scrolling as it measures new rows.
  const controller = new AbortController();

  scrolling = animate(from, 0, {
    duration: Math.min(0.85, 0.32 + from / 12500),
    ease: [0.22, 0.65, 0.3, 1],
    onUpdate: move,
    onComplete: () => controller.abort(),
    onStop: () => controller.abort(),
  });

  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(type, () => scrolling?.stop(), {
      signal: controller.signal,
      passive: true,
    });
  }
}

import type { BbExample } from "@/core/models/types/bb-example.types";

export function smilePattern(items: BbExample[]) {
  const codes = items
    .filter((item) => item.image)
    .map((item) => item.code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length);

  return codes.length ? new RegExp("(" + codes.join("|") + ")", "g") : null;
}

import { readEpisode } from "@/core/series/read-episode";
import type { Subscription } from "@/core/series/types/subscription.types";

export function parseSubscription(value: unknown): Subscription | null {
  const { id, title, latest } = (value ?? {}) as Partial<Subscription>;
  const validId = (v: unknown) =>
    typeof v === "string" && /^[1-9]\d{0,11}$/.test(v);
  return validId(id) &&
    typeof title === "string" &&
    title.length <= 1024 &&
    readEpisode(title)
    ? { id, title, latest: validId(latest) ? latest : id }
    : null;
}

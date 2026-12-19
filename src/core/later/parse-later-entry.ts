import type { LaterEntry } from "@/core/later/types/later-entry.types";

export function parseLaterEntry(value: unknown): LaterEntry | null {
  if (!value || typeof value !== "object") return null;
  const { id, title, savedAt } = value as Partial<LaterEntry>;
  if (
    typeof id !== "string" ||
    !/^\d{1,12}$/.test(id) ||
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 1024 ||
    typeof savedAt !== "number" ||
    !Number.isSafeInteger(savedAt) ||
    savedAt <= 0 ||
    savedAt > 8640000000000000
  )
    return null;

  return { id, title: title.trim(), savedAt };
}

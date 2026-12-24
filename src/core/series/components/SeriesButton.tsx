import { Bell, BellRing, BellOff } from "@/shared/ui/icons";
import { useState, useSyncExternalStore } from "react";
import { parseSubscription } from "@/core/series/parse-subscription";
import { readEpisode } from "@/core/series/read-episode";
import { seriesStore } from "@/core/series/series-store";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";

export function SeriesButton({
  id,
  title,
  compact = false,
}: {
  id: string;
  title: string;
  compact?: boolean;
}) {
  const items = useSyncExternalStore(
    seriesStore.subscribe,
    seriesStore.getItems
  );
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const item = parseSubscription({ id, title });
  if (!item) return null;

  const name = readEpisode(item.title).name.toLowerCase();
  const active = items.find(
    (entry) =>
      entry.id === id ||
      entry.latest === id ||
      readEpisode(entry.title).name.toLowerCase() === name
  );
  const Icon = active ? (compact ? BellOff : BellRing) : Bell;
  const label = active ? "Перестать следить" : "Следить за сериалом";
  async function toggle() {
    setBusy(true);
    try {
      if (active) await chrome.storage.local.remove("series:" + active.id);
      else await chrome.storage.local.set({ ["series:" + id]: item });
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Hint
      label={
        failed
          ? "Не удалось сохранить. Обновите страницу."
          : active
            ? label
            : "Уведомлять о новых сериях каждый час"
      }
    >
      <Button
        size={compact ? "icon-sm" : "sm"}
        variant={compact ? "ghost" : active ? "secondary" : "outline"}
        onClick={toggle}
        disabled={busy}
        aria-label={label}
        aria-pressed={!!active}
      >
        <Icon />
        {!compact && (failed ? "Повторить" : active ? "Отслеживается" : label)}
      </Button>
    </Hint>
  );
}

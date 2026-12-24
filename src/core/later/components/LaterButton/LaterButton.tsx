import { ClockCheck, ClockPlus, CircleAlert } from "@/shared/ui/icons";
import { useState, useSyncExternalStore, type JSX } from "react";

import type { LaterButtonProps } from "@/core/later/components/LaterButton/types/later-button-props.types";
import { laterStore } from "@/core/later/later-store";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";

function releaseId(href: string) {
  return href?.match(
    /^(?:https?:\/\/[^/?#]+)?\/(?:torrent|download)\/(\d{1,12})(?:[/?#]|$)/i
  )?.[1];
}

export function LaterButton({
  href,
  fallback,
  title,
  withText = false,
}: LaterButtonProps): JSX.Element | null {
  const id = releaseId(href) ?? releaseId(fallback);
  const saved = useSyncExternalStore(laterStore.subscribe, () =>
    laterStore.has(id)
  );
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  if (!id) return null;

  const action = failed
    ? "Не удалось сохранить. Повторить"
    : saved
      ? "Убрать из отложенных"
      : "Скачать позже";
  const Icon = failed ? CircleAlert : saved ? ClockCheck : ClockPlus;

  async function toggle() {
    setPending(true);
    setFailed(false);
    try {
      await laterStore.toggle(id, title);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <Hint label={action}>
      <Button
        variant={withText ? "outline" : "ghost"}
        size={withText ? "sm" : "icon-sm"}
        aria-label={withText ? action : action + " «" + title + "»"}
        aria-pressed={saved}
        data-later={saved}
        disabled={pending}
        onClick={toggle}
      >
        <Icon data-icon={withText ? "inline-start" : undefined} />
        {withText &&
          (failed ? "Повторить" : saved ? "Отложено" : "Скачать позже")}
      </Button>
    </Hint>
  );
}

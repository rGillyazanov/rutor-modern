import { RefreshCw } from "@/shared/ui/icons";
import { checkUpdate } from "@/core/updates/check-update";
import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { releaseUrl } from "@/core/updates/release-url";
export function ReleaseUpdate() {
  const [version, setVersion] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function refresh() {
    setBusy(true);
    const result = await checkUpdate(true);
    setBusy(false);
    if (!result) {
      setStatus("Не удалось проверить GitHub. Повторите позже.");
      return;
    }
    setVersion(result.version);
    setStatus(
      result.notified
        ? "Уведомление передано Chrome."
        : releaseUrl(result.version)
          ? "Обновление уже найдено."
          : "Установлена последняя версия."
    );
  }
  useEffect(() => {
    void chrome.storage.local
      .get("releaseVersion")
      .then(({ releaseVersion }) => setVersion(String(releaseVersion)));
  }, []);
  const url = releaseUrl(version);
  return (
    <>
      <Button
        type="button"
        className="col-start-2 row-start-1 self-center justify-self-end text-muted-foreground"
        size="icon-sm"
        variant="ghost"
        aria-label="Проверить обновления"
        title="Проверить обновления"
        disabled={busy}
        onClick={refresh}
      >
        <RefreshCw className={busy ? "motion-safe:animate-spin" : ""} />
      </Button>
      {status && (
        <p
          role="status"
          className="col-span-full text-xs text-muted-foreground"
        >
          {status}
        </p>
      )}
      {url && (
        <div className="col-span-full flex flex-col gap-1 text-xs text-muted-foreground">
          <Button
            nativeButton={false}
            render={
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
            size="sm"
          >
            Скачать обновление v{version}
          </Button>
          Распакуйте ZIP в папку расширения и нажмите «Перезагрузить» на
          chrome://extensions.
        </div>
      )}
    </>
  );
}

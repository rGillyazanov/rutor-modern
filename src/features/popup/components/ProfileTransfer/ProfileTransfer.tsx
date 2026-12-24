import { Download, Upload } from "@/shared/ui/icons";
import { useRef, useState, type JSX } from "react";

import { laterStore } from "@/core/later/later-store";
import { seriesStore } from "@/core/series/series-store";
import { profileFile } from "@/features/popup/lib/profile-file";
import type { PopupPageProps } from "@/features/popup/pages/PopupPage/types/popup-page-props.types";
import type { ExtensionProfile } from "@/features/popup/types/extension-profile.types";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

export function ProfileTransfer({ preferences }: PopupPageProps): JSX.Element {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ExtensionProfile | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function selectFile(file: File) {
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      setPreview(await profileFile.read(file));
    } catch {
      setMessage("Проверьте файл профиля Rutor Modern. Нужен JSON до 12 МБ.");
    } finally {
      setBusy(false);
    }
  }

  async function apply() {
    setBusy(true);
    try {
      const existing = new Set(seriesStore.getItems().map((item) => item.id));
      const added = preview.series.filter((item) => !existing.has(item.id));
      await laterStore.merge(preview.later, {
        ...preview.settings,
        ...Object.fromEntries(added.map((item) => ["series:" + item.id, item])),
      });
      setMessage("Профиль импортирован.");
    } catch {
      setMessage("Не удалось сохранить профиль. Проверьте свободное место.");
    } finally {
      setBusy(false);
      setPreview(null);
    }
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-medium">Профиль расширения</h2>
      <p
        className="text-xs text-muted-foreground"
        role="status"
      >
        {preview
          ? "Раздач в файле — " +
            preview.later.length +
            ". Подписок — " +
            preview.series.length +
            ". Списки объединятся, настройки заменятся."
          : message ||
            "Настройки, подписки и отложенные раздачи без данных входа на сайт."}
      </p>
      <Input
        ref={input}
        type="file"
        className="hidden"
        aria-label="Файл профиля"
        accept=".json,application/json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void selectFile(file);
        }}
      />
      <div className="grid grid-cols-2 gap-2">
        {preview ? (
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => setPreview(null)}
            >
              Отмена
            </Button>
            <Button
              size="sm"
              disabled={busy}
              onClick={apply}
            >
              Применить
            </Button>
          </>
        ) : (
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => profileFile.download(preferences)}
            >
              <Download data-icon="inline-start" />
              Экспорт
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => input.current.click()}
            >
              <Upload data-icon="inline-start" />
              Импорт
            </Button>
          </>
        )}
      </div>
    </section>
  );
}

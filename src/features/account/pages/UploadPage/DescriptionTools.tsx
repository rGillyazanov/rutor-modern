import { RemoveFormatting, Space } from "lucide-react";
import { Undo2 } from "@/shared/ui/icons";
import type { JSX } from "react";

import { readText } from "@/core/site/services/read-text";
import type { DescriptionActions } from "@/features/account/pages/UploadPage/description-actions";
import { Button } from "@/shared/ui/button";

const presetLabels: Record<string, string> = {
  "для видео": "Видео",
  "для музыки": "Музыка",
  "для игр": "Игры",
  "для аудиокниг": "Аудиокниги",
  "для софта": "Софт",
  "для журналов": "Журналы",
};

export function DescriptionTools({
  actions,
}: {
  actions: DescriptionActions;
}): JSX.Element {
  const { undo, presets, format, separate } = actions;
  return (
    <div className="flex flex-col gap-2 pt-2">
      {presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-muted-foreground">
            Вставить заготовку
          </span>
          {presets.map((link) => (
            <Button
              type="button"
              size="xs"
              variant="outline"
              key={link.textContent}
              onClick={() => link.click()}
            >
              {presetLabels[readText(link).toLowerCase()]}
            </Button>
          ))}
          {undo &&
            !undo.closest(
              '[hidden],[style*="display: none"],[style*="display:none"]'
            ) && (
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() => undo.click()}
              >
                <Undo2 />
                Отменить вставку
              </Button>
            )}
        </div>
      )}
      {(format || separate) && (
        <div className="flex flex-wrap items-center gap-2">
          {format && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => format.click()}
            >
              <RemoveFormatting />
              Форматировать
            </Button>
          )}
          {separate && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => separate.click()}
            >
              <Space />
              Добавить пробелы
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

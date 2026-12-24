import { Gamepad2, Laptop, Newspaper } from "lucide-react";
import {
  BookOpen,
  Clapperboard,
  Disc3,
  FileText,
  Headphones,
} from "@/shared/ui/icons";
import { useState, type JSX } from "react";

import type { UploadModel } from "@/core/models/types/upload-model.types";
import { CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Label } from "@/shared/ui/label";
import { Switch } from "@/shared/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";

const templates = {
  Видео: [Clapperboard, "text-blue-500"],
  Музыка: [Disc3, "text-pink-500"],
  Софт: [Laptop, "text-cyan-600"],
  Игра: [Gamepad2, "text-violet-500"],
  Аудиокнига: [Headphones, "text-orange-500"],
  "Электронная книга": [BookOpen, "text-emerald-600"],
  Журнал: [Newspaper, "text-rose-500"],
} as const;

export function TemplatePicker({ model }: { model: UploadModel }): JSX.Element {
  const { template, remember } = model;
  const [selected, setSelected] = useState(template.value);
  const [remembered, setRemembered] = useState(remember?.checked);
  const options = [...template.options].filter(
    (option) =>
      !option.hidden && !/выберите/i.test(option.text) && option.text.trim()
  );

  function choose([value]: string[]) {
    if (value == null) return;
    template.value = value;
    template.dispatchEvent(new Event("input", { bubbles: true }));
    template.dispatchEvent(new Event("change", { bubbles: true }));
    setSelected(template.value);
  }

  return (
    <>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Шаблон раздачи</CardTitle>
          {remember && (
            <Label className="gap-2 text-xs font-normal text-muted-foreground">
              <Switch
                size="sm"
                checked={remembered}
                disabled={remember.disabled}
                onCheckedChange={() => {
                  remember.click();
                  setRemembered(remember.checked);
                }}
              />
              Запомнить выбор
            </Label>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ToggleGroup
          aria-label="Шаблон раздачи"
          variant="outline"
          className="upload-templates"
          value={[selected]}
          onValueChange={choose}
        >
          {options.map((option) => {
            const [Icon, color] = templates[
              option.text as keyof typeof templates
            ] ?? [FileText, "text-slate-500"];
            return (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                disabled={option.disabled || template.disabled}
              >
                <Icon
                  className={color}
                  aria-hidden="true"
                />
                {option.text}
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      </CardContent>
    </>
  );
}

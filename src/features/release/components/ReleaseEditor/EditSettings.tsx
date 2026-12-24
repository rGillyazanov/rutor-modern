import { useState } from "react";
import { SlidersHorizontal } from "@/shared/ui/icons";
import type { ReleaseEdit } from "@/core/models/types/release-edit.types";

import { Card, CardContent, CardTitle, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { Separator } from "@/shared/ui/separator";
import { Switch } from "@/shared/ui/switch";

export function EditSettings({ model }: { model: ReleaseEdit }) {
  const { owner, category, extra } = model;
  const [visible, setVisible] = useState(owner.checked);
  const options = Array.from(category.options);

  return (
    <Card
      size="sm"
      className="min-w-0"
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          Параметры
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="edit-category">Категория</Label>
          <Select
            modal={false}
            defaultValue={category.value}
            items={Object.fromEntries(options.map((o) => [o.value, o.text]))}
            onValueChange={(value) => {
              category.value = value;
              category.dispatchEvent(new Event("change", { bubbles: true }));
            }}
          >
            <SelectTrigger
              id="edit-category"
              aria-label="Категория"
              className="w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="edit-owner">Показывать ник</Label>
            <Switch
              id="edit-owner"
              aria-label="Показывать ник"
              checked={visible}
              onCheckedChange={() => {
                owner.click();
                setVisible(owner.checked);
              }}
            />
          </div>
          <p
            className="text-xs text-muted-foreground"
            aria-live="polite"
          >
            {visible
              ? "Ник виден в карточке раздачи."
              : "Ник скрыт в карточке раздачи."}
          </p>
        </div>
        {extra.length > 0 && <Separator />}
        {extra.map(({ input, label }, i) => (
          <div
            className="flex min-w-0 flex-col gap-2"
            key={input.name || label}
          >
            <Label htmlFor={"edit-extra-" + i}>{label}</Label>
            <Input
              id={"edit-extra-" + i}
              disabled={input.disabled}
              readOnly={input.readOnly}
              defaultValue={input.value}
              maxLength={input.maxLength > 0 ? input.maxLength : undefined}
              placeholder={
                /похожие/i.test(label) ? "Поисковая фраза" : undefined
              }
              onChange={(e) => {
                input.value = e.target.value;
              }}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

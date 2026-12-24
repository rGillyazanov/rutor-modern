import { FileUp } from "lucide-react";
import { Eye, Upload } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { UploadField } from "@/features/account/pages/UploadPage/upload-field";
import { DescriptionTools } from "@/features/account/pages/UploadPage/DescriptionTools";
import type { DescriptionActions } from "@/features/account/pages/UploadPage/description-actions";
import { Button } from "@/shared/ui/button";
import { InputGroup } from "@/shared/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { Switch } from "@/shared/ui/switch";

export function UploadWidget({
  field,
  actions,
}: {
  field: UploadField;
  actions?: DescriptionActions;
}): JSX.Element {
  const { control, label } = field;
  const disabled = control.disabled;
  if (control instanceof HTMLSelectElement) {
    const options = [...control.options];
    return (
      <Select
        modal={false}
        value={control.value}
        disabled={disabled}
        items={Object.fromEntries(
          options.map((option) => [option.value, option.text])
        )}
        onValueChange={(value) => {
          control.value = value;
          control.dispatchEvent(new Event("input", { bubbles: true }));
          control.dispatchEvent(new Event("change", { bubbles: true }));
        }}
      >
        <SelectTrigger
          aria-label={label}
          className="w-full"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          align="start"
        >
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
    );
  }

  if (control instanceof HTMLInputElement && control.type === "checkbox") {
    return (
      <Switch
        aria-label={control.id === "show_owner" ? "Показывать ник" : label}
        checked={control.checked}
        disabled={disabled}
        onCheckedChange={() => control.click()}
      />
    );
  }

  if (control instanceof HTMLInputElement && control.type === "file") {
    return (
      <InputGroup className="h-auto min-h-11 flex-wrap gap-2 p-1.5">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={disabled}
          onClick={() => control.click()}
        >
          <FileUp />
          Выбрать файл
        </Button>
        <span
          className="min-w-0 flex-1 truncate pr-1 text-xs text-muted-foreground"
          aria-live="polite"
        >
          {control.files[0]?.name || "Файл не выбран"}
        </span>
      </InputGroup>
    );
  }

  if (control.type === "button" || control.type === "submit") {
    const text = (
      control instanceof HTMLButtonElement ? control.textContent : control.value
    ).trim();
    const publish = /залить/i.test(text);
    const preview = /просмотр/i.test(text);
    const action = publish || preview || /правка/i.test(text);
    return (
      <Button
        type="button"
        size={action ? "default" : "xs"}
        variant={publish ? "default" : action ? "outline" : "secondary"}
        disabled={disabled}
        title={control.title || undefined}
        onClick={() => control.click()}
      >
        {publish ? (
          <>
            <Upload />
            Залить раздачу
          </>
        ) : preview ? (
          <>
            <Eye />
            Предпросмотр
          </>
        ) : (
          text
        )}
      </Button>
    );
  }

  return (
    <>
      <InputGroup className="h-auto min-h-8 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25">
        <slot />
      </InputGroup>
      {actions && <DescriptionTools actions={actions} />}
    </>
  );
}

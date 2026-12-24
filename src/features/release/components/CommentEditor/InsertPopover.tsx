import { Image, Link2 } from "@/shared/ui/icons";
import { useId, useState } from "react";

import { commentUrl } from "@/features/release/components/CommentEditor/lib/comment-url";
import type { InsertPopoverProps } from "@/features/release/components/CommentEditor/types/insert-popover-props.types";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/ui/popover";

export function InsertPopover({ kind, selection, insert }: InsertPopoverProps) {
  const image = kind === "img";
  const label = image ? "Изображение" : "Ссылка";
  const Icon = image ? Image : Link2;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [caption, setCaption] = useState("");
  const [error, setError] = useState("");

  function changeOpen(next: boolean) {
    if (next) {
      const selected = selection().trim();
      const url = commentUrl(selected);
      setAddress(url ?? "");
      setCaption(url || image ? "" : selected);
      setError("");
    }
    setOpen(next);
  }

  function apply() {
    const url = commentUrl(address);
    if (!url) {
      setError("Укажите полный адрес с https:// или http://.");
      return;
    }
    const text = caption.trim();
    if (image) insert("[img]" + url + "[/img]");
    else
      insert(
        text ? "[url=" + url + "]" + text + "[/url]" : "[url]" + url + "[/url]"
      );
    setOpen(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={changeOpen}
    >
      <Hint
        label={image ? "Вставить изображение по ссылке" : "Вставить ссылку"}
      >
        <PopoverTrigger
          render={
            <Button
              type="button"
              aria-label={label}
              size="icon-sm"
              variant="ghost"
            />
          }
        >
          <Icon />
        </PopoverTrigger>
      </Hint>
      <PopoverContent
        align="start"
        finalFocus={false}
        aria-label={label}
        className="w-[min(21rem,90vw)] gap-3 p-3"
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.nativeEvent.isComposing &&
            event.target instanceof HTMLInputElement
          ) {
            event.preventDefault();
            apply();
          }
        }}
      >
        <PopoverTitle>
          {image ? "Вставить изображение" : "Вставить ссылку"}
        </PopoverTitle>
        <div className="grid gap-1.5">
          <Label htmlFor={id}>
            {image ? "Адрес изображения" : "Адрес ссылки"}
          </Label>
          <Input
            id={id}
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder={
              image ? "https://example.org/photo.jpg" : "https://example.org"
            }
            aria-invalid={Boolean(error)}
            aria-describedby={error ? id + "-error" : undefined}
            value={address}
            onChange={(event) => {
              setAddress(event.target.value);
              setError("");
            }}
          />
          {error && (
            <p
              role="alert"
              id={id + "-error"}
              className="text-xs text-destructive"
            >
              {error}
            </p>
          )}
        </div>
        {image ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Откройте картинку на сайте, нажмите правой кнопкой и выберите
            «Копировать адрес изображения». Вставьте адрес в поле выше.
          </p>
        ) : (
          <div className="grid gap-1.5">
            <Label htmlFor={id + "-text"}>Текст ссылки</Label>
            <Input
              id={id + "-text"}
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Если пусто, покажем адрес"
            />
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setOpen(false)}
          >
            Отмена
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={apply}
          >
            Вставить
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

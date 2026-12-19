import {
  Bold,
  Italic,
  Underline,
  Link2,
  Image,
  Quote,
  List,
  SquareCode,
  EyeOff,
  Palette,
} from "lucide-react";
import type { JSX } from "react";

import { SmilePicker } from "@/features/release/components/CommentEditor/SmilePicker";
import type { InsertText } from "@/features/release/components/CommentEditor/types/insert-text.types";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from "@/shared/ui/dropdown-menu";

const marks = [
  ["Жирный", Bold, "b"],
  ["Курсив", Italic, "i"],
  ["Подчёркнутый", Underline, "u"],
  ["Ссылка", Link2, "url"],
  ["Изображение", Image, "img"],
  ["Цитата", Quote, "quote"],
  ["Список", List, "ul"],
  ["Код", SquareCode, "pre"],
  ["Спойлер", EyeOff, "hide"],
] as const;
const colors = [
  ["Синий", "blue"],
  ["Зелёный", "green"],
  ["Фиолетовый", "purple"],
  ["Оранжевый", "orange"],
  ["Серый", "gray"],
];

export function FormatBar({ insert }: { insert: InsertText }): JSX.Element {
  return (
    <fieldset
      aria-label="Форматирование"
      className="flex flex-wrap items-center gap-0.5 border-b bg-muted/40 p-2 text-muted-foreground"
    >
      {marks.map(([label, Icon, tag]) => (
        <Hint
          key={tag}
          label={label}
        >
          <Button
            type="button"
            aria-label={label}
            size="icon-sm"
            variant="ghost"
            onClick={() =>
              insert(
                tag === "ul" ? "[ul][*]" : "[" + tag + "]",
                "[/" + tag + "]"
              )
            }
          >
            <Icon />
          </Button>
        </Hint>
      ))}
      <DropdownMenu modal={false}>
        <Hint label="Цвет текста">
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                aria-label="Цвет текста"
                variant="ghost"
                size="icon-sm"
              />
            }
          >
            <Palette />
          </DropdownMenuTrigger>
        </Hint>
        <DropdownMenuContent align="start">
          <DropdownMenuGroup>
            {colors.map(([label, color]) => (
              <DropdownMenuItem
                key={color}
                onClick={() => insert("[color=" + color + "]", "[/color]")}
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <SmilePicker insert={insert} />
    </fieldset>
  );
}

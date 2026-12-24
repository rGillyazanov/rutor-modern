import { insertCode } from "@/features/release/components/CommentEditor/lib/insert-code";
import { useRef, useState } from "react";
import { RemoveFormatting } from "lucide-react";
import { Eye, Pencil } from "@/shared/ui/icons";
import type { ReleaseEdit } from "@/core/models/types/release-edit.types";
import { FormatBar } from "@/features/release/components/CommentEditor/FormatBar";
import { CommentPreview } from "@/features/release/components/CommentEditor/CommentPreview";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";

export function EditDescription({ model }: { model: ReleaseEdit }) {
  const { body, format } = model;
  const editor = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(body.value);

  const update = (value: string) => {
    body.value = value;
    setText(value);
  };

  function insert(prefix: string, suffix = "") {
    update(insertCode(editor.current, prefix, suffix));
  }

  return (
    <Tabs
      defaultValue="edit"
      className="min-w-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList aria-label="Режим описания">
          <TabsTrigger value="edit">
            <Pencil />
            Описание
          </TabsTrigger>
          <TabsTrigger value="preview">
            <Eye />
            Предпросмотр
          </TabsTrigger>
        </TabsList>
        <span className="text-xs text-muted-foreground tabular-nums">
          {text.length.toLocaleString("ru-RU")} зн.
        </span>
      </div>
      <TabsContent
        value="edit"
        keepMounted
        className="min-w-0"
      >
        <div className="overflow-hidden rounded-lg border border-input focus-within:ring-2 focus-within:ring-ring/50">
          <FormatBar
            insert={insert}
            selection={() =>
              editor.current.value.slice(
                editor.current.selectionStart,
                editor.current.selectionEnd
              )
            }
          />
          <Textarea
            ref={editor}
            aria-label="Описание раздачи"
            className="[field-sizing:fixed] h-[45vh] min-h-72 rounded-none border-0 px-3 py-3 leading-relaxed shadow-none focus-visible:ring-0"
            value={text}
            onChange={(e) => update(e.target.value)}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {format && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                format.click();
                update(body.value);
              }}
            >
              <RemoveFormatting />
              Форматировать
            </Button>
          )}
          <Button
            nativeButton={false}
            render={
              <a
                href="/bb.php"
                target="_blank"
                rel="noopener noreferrer"
              />
            }
            size="sm"
            variant="link"
            className="px-0"
          >
            Справочник BB-кодов
          </Button>
          <Button
            nativeButton={false}
            render={
              <a
                href="/filter.php"
                target="_blank"
                rel="noopener noreferrer"
              />
            }
            size="sm"
            variant="link"
            className="px-0"
          >
            Запрещённые слова
          </Button>
        </div>
      </TabsContent>
      <TabsContent value="preview">
        <CommentPreview
          label="Предпросмотр раздачи"
          showImages={false}
          text={text}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Для изображений видны только адреса. Оформление на Rutor может
          отличаться.
        </p>
      </TabsContent>
    </Tabs>
  );
}

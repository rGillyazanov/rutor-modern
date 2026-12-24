import { CodeXml } from "lucide-react";
import { ArrowLeft, BookOpen, Send, Eye, Pencil } from "@/shared/ui/icons";
import { useState, useEffect, type JSX } from "react";
import { CommentPreview } from "@/features/release/components/CommentEditor/CommentPreview";

import { CommentRating } from "@/features/release/components/CommentEditor/CommentRating";
import { CommentInput } from "@/features/release/components/CommentEditor/CommentInput";
import { sendComment } from "@/features/release/components/CommentEditor/lib/send-comment";
import type { CommentEditorProps } from "@/features/release/components/CommentEditor/types/comment-editor-props.types";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter } from "@/shared/ui/card";
import { Field, FieldTitle } from "@/shared/ui/field";
import { Alert, AlertDescription } from "@/shared/ui/alert";

export function CommentEditor({
  model,
  inline = false,
  reply,
}: CommentEditorProps): JSX.Element {
  const { source, title, release, ratings } = model;
  const [text, setText] = useState(source.value);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (reply) setPreview(false);
  }, [reply]);
  const tooLong = source.maxLength > 0 && text.length > source.maxLength;

  function update(value: string) {
    source.value = value;
    source.dispatchEvent(new Event("input", { bubbles: true }));
    setText(value);
    setNotice("");
  }
  async function publish() {
    setPending(true);
    try {
      const message = await sendComment(model);
      setNotice(message);
      if (message) setPending(false);
    } catch {
      setNotice(
        "Не удалось проверить комментарий. Текст сохранён в поле, попробуйте ещё раз."
      );
      setPending(false);
    }
  }

  return (
    <section
      className={
        inline
          ? "flex w-full min-w-0 flex-col gap-3"
          : "mx-auto flex w-full max-w-3xl flex-col gap-4"
      }
    >
      {!inline && (
        <header className="flex flex-col gap-2">
          <a
            href={release}
            className="flex w-fit items-start gap-2 text-sm text-muted-foreground hover:text-foreground hover:underline"
          >
            <ArrowLeft className="mt-0.5 size-4 shrink-0" />
            <span className="[overflow-wrap:anywhere]">{title}</span>
          </a>
          <h1>Новый комментарий</h1>
        </header>
      )}
      <Card className="gap-3">
        <CardContent className="flex flex-col gap-4">
          <Field>
            <div className="flex items-center justify-between gap-2">
              <FieldTitle>
                {inline ? "Новый комментарий" : "Комментарий"}
              </FieldTitle>
              <span className="caption tabular-nums">
                {text.length}
                {source.maxLength > 0 && " / " + source.maxLength}
              </span>
            </div>
            <div hidden={preview}>
              <CommentInput
                initial={text}
                update={update}
                reply={reply}
              />
            </div>
            {preview && <CommentPreview text={text} />}
            {(notice || tooLong) && (
              <Alert variant="destructive">
                <AlertDescription>
                  {tooLong
                    ? "Сократите комментарий до " +
                      source.maxLength +
                      " символов."
                    : notice}
                </AlertDescription>
              </Alert>
            )}
          </Field>
        </CardContent>
        <CardFooter className="flex-wrap justify-end gap-3 py-3">
          {ratings.length > 0 && <CommentRating ratings={ratings} />}
          <Button
            size="sm"
            variant="outline"
            disabled={!text.trim() || pending}
            onClick={() => setPreview(!preview)}
          >
            {preview ? (
              <>
                <Pencil />
                Изменить
              </>
            ) : (
              <>
                <Eye />
                Предпросмотр
              </>
            )}
          </Button>
          {!inline && (
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<a href={release} />}
              role="link"
            >
              Отмена
            </Button>
          )}
          <Button
            size="sm"
            disabled={
              !text.trim() || tooLong || pending || !source.validity.valid
            }
            onClick={publish}
          >
            <Send data-icon="inline-start" />
            {pending ? "Отправляем…" : "Отправить"}
          </Button>
        </CardFooter>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <p>Пишите о раздаче. Сюжетные подробности прячьте под спойлер.</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <Button
            variant="link"
            size="sm"
            className="px-0"
            nativeButton={false}
            role="link"
            render={<a href="/torrent/139014" />}
          >
            <BookOpen data-icon="inline-start" />
            Правила комментирования
          </Button>
          <Button
            variant="link"
            size="sm"
            className="px-0"
            nativeButton={false}
            role="link"
            render={<a href="/bb.php" />}
          >
            <CodeXml data-icon="inline-start" />
            BB-коды и смайлики
          </Button>
        </div>
      </div>
    </section>
  );
}

import { ArrowLeft, Save, FileText, Info } from "@/shared/ui/icons";
import { useState } from "react";
import type { ReleaseEdit } from "@/core/models/types/release-edit.types";
import { EditDescription } from "@/features/release/components/ReleaseEditor/EditDescription";
import { EditSettings } from "@/features/release/components/ReleaseEditor/EditSettings";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Label } from "@/shared/ui/label";
import { Input } from "@/shared/ui/input";
import { Badge } from "@/shared/ui/badge";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/shared/ui/accordion";

export function ReleaseEditor({ model }: { model: ReleaseEdit }) {
  const { title, body, release, submit } = model;
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const save = () => {
    if (!title.value.trim() || !body.value.trim()) {
      setError(
        !title.value.trim()
          ? "Укажите название раздачи."
          : "Добавьте описание раздачи."
      );
      return;
    }

    setError("");
    const form = submit.form;
    if (!form.checkValidity()) {
      setError("Проверьте значения полей перед сохранением.");
      return;
    }

    // The original submitter owns Rutor's handler, action and hidden fields.
    const onSubmit = (event: SubmitEvent) => {
      queueMicrotask(() => setPending(!event.defaultPrevented));
    };

    form.addEventListener("submit", onSubmit);
    submit.click();
    form.removeEventListener("submit", onSubmit);
  };

  return (
    <section className="upload-page flex min-w-0 flex-col gap-4">
      <div className="flex flex-col items-start gap-1">
        <Button
          variant="link"
          nativeButton={false}
          render={<a href={release} />}
          className="h-auto px-0 text-muted-foreground"
        >
          <ArrowLeft />К раздаче
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <h1>Редактирование раздачи</h1>
          <Badge
            variant="secondary"
            className="tabular-nums"
          >
            № {release.split("/")[2]}
          </Badge>
        </div>
      </div>
      <div className="upload-layout">
        <Card className="min-w-0">
          <CardContent className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-title">
                <FileText className="size-4 text-muted-foreground" />
                Название
              </Label>
              <Input
                id="edit-title"
                className="h-10"
                required
                defaultValue={title.value}
                maxLength={title.maxLength > 0 ? title.maxLength : undefined}
                onChange={(e) => {
                  title.value = e.target.value;
                  setError("");
                }}
              />
            </div>
            <EditDescription model={model} />
            {model.details && (
              <Accordion>
                <AccordionItem value="metadata">
                  <AccordionTrigger>
                    <span className="flex items-center gap-2">
                      <Info className="size-4 text-muted-foreground" />
                      Информация о торренте
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <slot name="torrent-info" />
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}
          </CardContent>
        </Card>
        <div className="flex min-w-0 flex-col gap-3">
          <EditSettings model={model} />
          {error && (
            <p
              role="alert"
              className="text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <Button
            disabled={pending}
            className="h-10 w-full"
            onClick={save}
          >
            <Save />
            {pending ? "Сохраняем…" : "Сохранить изменения"}
          </Button>
        </div>
      </div>
    </section>
  );
}

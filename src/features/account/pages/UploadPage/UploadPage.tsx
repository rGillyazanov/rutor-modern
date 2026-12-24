import { FileSearch, ListChecks, CircleSlash } from "lucide-react";
import { BookOpen, ClipboardList, Search } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { UploadModel } from "@/core/models/types/upload-model.types";
import { TemplatePicker } from "@/features/account/pages/UploadPage/TemplatePicker";
import { UploadFields } from "@/features/account/pages/UploadPage/UploadFields";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Separator } from "@/shared/ui/separator";

export function UploadPage({ model }: { model: UploadModel }): JSX.Element {
  return (
    <section className="upload-page flex min-w-0 flex-col gap-4">
      <h1>Новая раздача</h1>
      <div className="upload-layout">
        <Card className="min-w-0 gap-4">
          <TemplatePicker model={model} />
          <CardContent className="upload-body min-w-0">
            <UploadFields content={model.content} />
            <slot name="upload-form" />
          </CardContent>
        </Card>
        <Card
          size="sm"
          className="min-w-0"
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="size-4 text-muted-foreground" />
              Перед публикацией
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <p className="text-muted-foreground">
              Проверьте, нет ли на трекере такой же раздачи.
            </p>
            <Button
              nativeButton={false}
              render={<a href="/search/" />}
              variant="outline"
            >
              <Search />
              Проверить в поиске
            </Button>
            <Separator />
            <p className="text-muted-foreground">
              Раздачу могут отправить на проверку. Вопросы модератора появятся в
              комментариях к ней.
            </p>
            <Button
              variant="link"
              nativeButton={false}
              render={<a href="/bb.php" />}
              className="h-auto self-start px-0"
            >
              <BookOpen />
              Справочник BB-кодов
            </Button>
            {model.rules.length > 0 && (
              <>
                <Separator />
                <Accordion>
                  {model.rules.map(({ slot, title }) => {
                    const Icon =
                      slot === "upload-limits"
                        ? CircleSlash
                        : slot === "upload-tips"
                          ? ListChecks
                          : FileSearch;
                    return (
                      <AccordionItem
                        key={slot}
                        value={slot}
                      >
                        <AccordionTrigger className="items-center gap-2 text-left">
                          <Icon className="size-4 shrink-0 text-muted-foreground" />
                          {title}
                        </AccordionTrigger>
                        <AccordionContent>
                          <slot name={slot} />
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

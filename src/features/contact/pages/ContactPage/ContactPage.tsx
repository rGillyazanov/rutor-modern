import type { JSX } from "react";

import type { ContactPageProps } from "@/features/contact/pages/ContactPage/types/contact-page-props.types";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";

export function ContactPage({ notes }: ContactPageProps): JSX.Element {
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>
          <h1>Связаться с администрацией</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          action="/advertise.php"
          method="post"
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Электронная почта</FieldLabel>
              <Input
                id="email"
                type="email"
                name="email"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="contacts">
                Компания и контактные данные
              </FieldLabel>
              <Textarea
                name="contacts"
                id="contacts"
                rows={4}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="offer">Текст предложения</FieldLabel>
              <Textarea
                name="offer"
                id="offer"
                rows={7}
              />
            </Field>
            {notes.map((note) => (
              <FieldDescription key={note}>{note}</FieldDescription>
            ))}
            <Button type="submit">Отправить</Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

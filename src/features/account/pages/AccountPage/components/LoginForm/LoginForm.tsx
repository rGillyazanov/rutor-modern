import type { JSX } from "react";

import type { LoginFormProps } from "@/features/account/pages/AccountPage/components/LoginForm/types/login-form-props.types";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

export function LoginForm({
  action,
  method,
  change,
}: LoginFormProps): JSX.Element {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Войти в Rutor</h1>
          </CardTitle>
          <CardDescription>Введите имя пользователя и пароль.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action={action}
            method={method}
          >
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Имя пользователя</FieldLabel>
                <Input
                  name="nick"
                  id="name"
                  autoComplete="username"
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Пароль</FieldLabel>
                  <Button
                    type="button"
                    className="ms-auto h-auto px-0"
                    variant="link"
                    onClick={() => change("recover1")}
                  >
                    Забыли пароль?
                  </Button>
                </div>
                <Input
                  name="password"
                  autoComplete="current-password"
                  id="password"
                  type="password"
                  required
                />
              </Field>
              <Field>
                <Button type="submit">Войти</Button>
                <FieldDescription className="text-center">
                  Нет аккаунта?{" "}
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0"
                    onClick={() => change("register")}
                  >
                    {"Зарегистрироваться"}
                  </Button>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

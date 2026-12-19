// shadcn login-01 adapted to the original Rutor username and POST endpoint.

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type FormProps = {
  action: string;
  method: string;
  change: (step: string) => void;
};
export function LoginForm({ action, method, change }: FormProps) {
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
          <form action={action} method={method}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Имя пользователя</FieldLabel>
                <Input name="nick" id="name" autoComplete="username" required />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Пароль</FieldLabel>
                  <Button
                    type="button"
                    className="ms-auto px-0 h-auto"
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

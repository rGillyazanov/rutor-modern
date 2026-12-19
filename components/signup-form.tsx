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
export function SignupForm({ action, method, change }: FormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1>Создать аккаунт</h1>
        </CardTitle>
        <CardDescription>
          Выберите имя пользователя и укажите почту для восстановления доступа.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} method={method}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="name">Имя пользователя</FieldLabel>
              <Input name="nick" id="name" autoComplete="username" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Электронная почта</FieldLabel>
              <Input
                id="email"
                name="mail"
                autoComplete="email"
                type="email"
                placeholder="name@example.com"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Пароль</FieldLabel>
              <Input
                name="password"
                autoComplete="new-password"
                id="password"
                type="password"
                required
              />
            </Field>
            <FieldGroup>
              <Field>
                <Button type="submit">Зарегистрироваться</Button>
                <FieldDescription className="text-center">
                  Уже есть аккаунт?{" "}
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0"
                    onClick={() => change("login")}
                  >
                    {"Войти"}
                  </Button>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

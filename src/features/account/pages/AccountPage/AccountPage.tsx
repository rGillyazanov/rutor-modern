import { useState } from "react";
import type { JSX } from "react";

import { LoginForm } from "@/features/account/pages/AccountPage/components/LoginForm";
import { SignupForm } from "@/features/account/pages/AccountPage/components/SignupForm";
import type { AccountPageProps } from "@/features/account/pages/AccountPage/types/account-page-props.types";
import { Fade } from "@/shared/components/Fade";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

export function AccountPage({ forms }: AccountPageProps): JSX.Element {
  const [step, setStep] = useState("login");
  const form = forms.find((formOption) =>
    formOption.action.endsWith("?" + step)
  );

  return (
    <div className="account">
      <Fade change={step}>
        {step === "login" ? (
          <LoginForm
            {...form}
            change={setStep}
          />
        ) : step === "register" ? (
          <SignupForm
            {...form}
            change={setStep}
          />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>
                <h1>Восстановить пароль</h1>
              </CardTitle>
              <CardDescription>
                Укажите почту, которую использовали при регистрации.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form {...form}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="mail">Электронная почта</FieldLabel>
                    <Input
                      id="mail"
                      name="mail"
                      type="email"
                      autoComplete="email"
                      required
                    />
                  </Field>
                  <Field>
                    <Button type="submit">Восстановить пароль</Button>
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => setStep("login")}
                    >
                      Вернуться ко входу
                    </Button>
                  </Field>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>
        )}
      </Fade>
    </div>
  );
}

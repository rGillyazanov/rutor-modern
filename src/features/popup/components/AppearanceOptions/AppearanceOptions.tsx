import type { JSX } from "react";

import { isPopup } from "@/core/preferences/is-popup";
import { savePreferences } from "@/core/preferences/save-preferences";
import type { AppearanceOptionsProps } from "@/features/popup/components/AppearanceOptions/types/appearance-options-props.types";
import { PreferenceSwitch } from "@/shared/components/PreferenceSwitch";
import { FieldGroup, Field, FieldTitle } from "@/shared/ui/field";
import { Check } from "@/shared/ui/icons";
import { Button } from "@/shared/ui/button";
import { Hint } from "@/shared/components/Hint";
import { accentColors } from "@/core/preferences/accent-colors";

export function AppearanceOptions({
  preferences,
}: AppearanceOptionsProps): JSX.Element {
  return (
    <FieldGroup>
      {isPopup && (
        <PreferenceSwitch
          label="Новое оформление"
          value={preferences.enabled}
          update={(enabled) => savePreferences({ enabled })}
        />
      )}
      <PreferenceSwitch
        label="Тёмная тема"
        value={preferences.theme === "dark"}
        update={(dark) => savePreferences({ theme: dark ? "dark" : "light" })}
      />
      <PreferenceSwitch
        label="Компактные строки"
        value={preferences.compact}
        update={(compact) => savePreferences({ compact })}
      />
      <Field>
        <FieldTitle>Интерфейс</FieldTitle>
        <fieldset
          className="flex min-w-0 items-center gap-2 border-0 p-0"
          aria-label="Интерфейс"
        >
          <Button
            className="flex-1"
            variant={preferences.uiMode === "shadcn" ? "default" : "outline"}
            aria-pressed={preferences.uiMode === "shadcn"}
            onClick={() => savePreferences({ uiMode: "shadcn" })}
          >
            shadcn/ui
          </Button>
          <Button
            className="flex-1"
            variant={preferences.uiMode === "animate" ? "default" : "outline"}
            aria-pressed={preferences.uiMode === "animate"}
            onClick={() => savePreferences({ uiMode: "animate" })}
          >
            Animate UI
          </Button>
        </fieldset>
      </Field>
      <Field>
        <FieldTitle>Акцентный цвет</FieldTitle>
        <div className="flex items-center justify-between gap-1">
          {Object.entries(accentColors).map(
            ([accent, [label, light, dark]]) => (
              <Hint
                key={accent}
                label={label}
              >
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={label}
                  aria-pressed={preferences.accent === accent}
                  className="rounded-full text-primary-foreground aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2 aria-pressed:ring-offset-background"
                  style={{
                    backgroundColor:
                      preferences.theme === "dark" ? dark : light,
                  }}
                  onClick={() => savePreferences({ accent })}
                >
                  {preferences.accent === accent && <Check />}
                </Button>
              </Hint>
            )
          )}
        </div>
      </Field>
    </FieldGroup>
  );
}

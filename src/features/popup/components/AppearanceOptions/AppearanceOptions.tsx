import type { JSX } from "react";

import { isPopup } from "@/core/preferences/is-popup";
import { savePreferences } from "@/core/preferences/save-preferences";
import type { AppearanceOptionsProps } from "@/features/popup/components/AppearanceOptions/types/appearance-options-props.types";
import { PreferenceSwitch } from "@/shared/components/PreferenceSwitch";
import { FieldGroup, Field, FieldTitle } from "@/shared/ui/field";
import { Check } from "lucide-react";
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

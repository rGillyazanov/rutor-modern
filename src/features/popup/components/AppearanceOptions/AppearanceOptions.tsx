import type { JSX } from "react";

import { isPopup } from "@/core/preferences/is-popup";
import { savePreferences } from "@/core/preferences/save-preferences";
import type { AppearanceOptionsProps } from "@/features/popup/components/AppearanceOptions/types/appearance-options-props.types";
import { PreferenceSwitch } from "@/shared/components/PreferenceSwitch";
import { FieldGroup } from "@/shared/ui/field";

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
    </FieldGroup>
  );
}

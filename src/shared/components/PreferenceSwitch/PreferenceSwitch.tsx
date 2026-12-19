import { useId } from "react";
import type { JSX } from "react";

import type { PreferenceSwitchProps } from "@/shared/components/PreferenceSwitch/types/preference-switch-props.types";
import { Field, FieldLabel } from "@/shared/ui/field";
import { Switch } from "@/shared/ui/switch";

export function PreferenceSwitch({
  label,
  value,
  update,
}: PreferenceSwitchProps): JSX.Element {
  const id = useId();

  return (
    <Field orientation="horizontal">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Switch
        id={id}
        checked={value}
        onCheckedChange={update}
      />
    </Field>
  );
}

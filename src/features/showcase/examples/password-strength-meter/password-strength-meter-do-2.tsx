import { Field } from "@/ui/components/field";
import { PasswordInput } from "@/ui/components/password-input";
import * as React from "react";

export function PasswordStrengthMeterDo2Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <Field label="New password">
      <PasswordInput value={value} onChange={setValue} />
    </Field>
  );
}

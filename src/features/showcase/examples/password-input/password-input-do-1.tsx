import { Field } from "@/ui/components/field";
import { PasswordInput } from "@/ui/components/password-input";
import * as React from "react";

export function PasswordInputDo1Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <Field label="Password">
      <PasswordInput value={value} onChange={setValue} />
    </Field>
  );
}

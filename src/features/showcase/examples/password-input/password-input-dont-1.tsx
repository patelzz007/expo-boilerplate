import { Field } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import * as React from "react";

export function PasswordInputDont1Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <Field label="Password">
      <Input value={value} onChange={setValue} secureTextEntry />
    </Field>
  );
}

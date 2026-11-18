import { Field } from "@/ui/components/field";
import { PasswordInput } from "@/ui/components/password-input";
import * as React from "react";

export function PasswordInput1Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  const [visible, setVisible] = React.useState<boolean>(false);
  return (
    <Field label="Password">
      <PasswordInput value={value} onChange={setValue} visible={visible} onVisibleChange={setVisible} />
    </Field>
  );
}

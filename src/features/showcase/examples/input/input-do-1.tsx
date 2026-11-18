import { Field } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import * as React from "react";

export function InputDo1Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <Field label="Email">
      <Input value={value} onChange={setValue} keyboardType="email-address" autoCapitalize="none" />
    </Field>
  );
}

import { Field } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import * as React from "react";

export function LabelDont2Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <Field label="Company *">
      <Input value={value} onChange={setValue} />
    </Field>
  );
}

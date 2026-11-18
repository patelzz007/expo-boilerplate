import { Field } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";
import * as React from "react";

export function Label3Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <Field label="Message">
      <Textarea value={value} onChange={setValue} />
    </Field>
  );
}

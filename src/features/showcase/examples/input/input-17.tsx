import { Badge } from "@/ui/components/badge";
import { Field } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import * as React from "react";

export function Input17Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <Field label="API key" labelTrailing={<Badge label="New" tone="success" size="sm" />}>
      <Input value={value} onChange={setValue} autoCapitalize="none" />
    </Field>
  );
}

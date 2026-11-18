import { Field } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";
import * as React from "react";
import { Text } from "react-native";

/** The longest bio. */
const MAX = 200;

export function Label9Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <Field
      label="Bio"
      labelTrailing={
        <Text className="font-sans text-caption text-muted-foreground tabular-nums">{`${String(value.length)}/${String(MAX)}`}</Text>
      }>
      <Textarea value={value} onChange={setValue} maxLength={MAX} />
    </Field>
  );
}

import { Checkbox } from "@/ui/components/checkbox";
import * as React from "react";

export function CheckboxDo1Example(): React.JSX.Element {
  const [checked, setChecked] = React.useState<boolean>(false);
  return <Checkbox label="Email me product updates" checked={checked} onChange={setChecked} />;
}

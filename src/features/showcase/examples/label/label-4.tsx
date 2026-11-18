import { Field } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Label4Example(): React.JSX.Element {
  return (
    <Field label="Email" disabled>
      <Input value="avery@acme.com" onChange={ignorePress} />
    </Field>
  );
}

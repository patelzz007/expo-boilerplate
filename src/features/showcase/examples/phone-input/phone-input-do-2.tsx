import { PhoneInput } from "@/ui/components/phone-input";
import * as React from "react";

export function PhoneInputDo2Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return <PhoneInput value={value} onChange={setValue} defaultCountry="MY" accessibilityLabel="Phone" />;
}

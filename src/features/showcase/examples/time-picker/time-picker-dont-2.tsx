import { TimePicker } from "@/ui/components/time-picker";
import * as React from "react";

export function TimePickerDont2Example(): React.JSX.Element {
  const [time, setTime] = React.useState<string | null>(null);
  return <TimePicker label="Start" value={time} onChange={setTime} />;
}

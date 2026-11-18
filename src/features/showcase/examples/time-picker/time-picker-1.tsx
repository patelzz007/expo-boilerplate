import { Card } from "@/ui/components/card";
import { TimePickerPanel } from "@/ui/components/time-picker";
import * as React from "react";

export function TimePicker1Example(): React.JSX.Element {
  const [time, setTime] = React.useState<string | null>("09:30");
  return (
    <Card>
      <TimePickerPanel value={time} onChange={setTime} minuteStep={5} />
    </Card>
  );
}

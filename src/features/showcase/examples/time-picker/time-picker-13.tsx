import { Button } from "@/ui/components/button";
import { DateField } from "@/ui/components/date-field";
import { TimePickerPanel } from "@/ui/components/time-picker";
import * as React from "react";
import { Text, View } from "react-native";
import type { LocalDate } from "@/shared";

import { ignorePress, SAMPLE_LOCALE, SAMPLE_MAX_DATE, SAMPLE_TODAY } from "../example-support";

export function TimePicker13Example(): React.JSX.Element {
  const [day, setDay] = React.useState<LocalDate | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  return (
    <View className="gap-3">
      <DateField
        label="Day"
        value={day}
        onChange={setDay}
        minDate={SAMPLE_TODAY}
        maxDate={SAMPLE_MAX_DATE}
        today={SAMPLE_TODAY}
        locale={SAMPLE_LOCALE}
        placeholder="Pick a day"
      />
      <TimePickerPanel value={time} onChange={setTime} minuteStep={15} />
      <Text className="font-sans text-body text-muted-foreground">
        {day === null || time === null ? "Pick a day and a time." : `Scheduled for ${day} at ${time}.`}
      </Text>
      <Button label="Schedule" disabled={day === null || time === null} onPress={ignorePress} />
    </View>
  );
}

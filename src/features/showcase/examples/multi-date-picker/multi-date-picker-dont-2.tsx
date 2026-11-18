import type { LocalDate } from "@/shared";
import { MultiDateField } from "@/ui/components/multi-date-field";
import * as React from "react";

import { SAMPLE_LOCALE, SAMPLE_MAX_DATE, SAMPLE_MIN_DATE, SAMPLE_TODAY } from "../example-support";

const NO_DAYS: readonly LocalDate[] = [];

export function MultiDatePickerDont2Example(): React.JSX.Element {
  const [days, setDays] = React.useState<readonly LocalDate[]>(NO_DAYS);
  return (
    <MultiDateField
      label="Trip"
      today={SAMPLE_TODAY}
      minDate={SAMPLE_MIN_DATE}
      maxDate={SAMPLE_MAX_DATE}
      locale={SAMPLE_LOCALE}
      value={days}
      onChange={setDays}
      placeholder="Tap every day of the trip"
    />
  );
}

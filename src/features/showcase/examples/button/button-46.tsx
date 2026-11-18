import { Button } from "@/ui/components/button";
import { PulseDot } from "@/ui/components/pulse-dot";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Button46Example(): React.JSX.Element {
  return (
    <Button
      label="Live"
      variant="outline"
      trailing={<PulseDot tone="success" />}
      accessibilityLabel="Live, streaming now"
      onPress={ignorePress}
    />
  );
}

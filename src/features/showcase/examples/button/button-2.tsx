import { Button } from "@/ui/components/button";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Button2Example(): React.JSX.Element {
  return <Button label="Secondary" variant="secondary" onPress={ignorePress} />;
}

import { Button } from "@/ui/components/button";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Button5Example(): React.JSX.Element {
  return <Button label="Destructive" variant="destructive" onPress={ignorePress} />;
}

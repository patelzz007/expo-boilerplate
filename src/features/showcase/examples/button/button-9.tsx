import { Button } from "@/ui/components/button";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Button9Example(): React.JSX.Element {
  return <Button label="Large" size="lg" onPress={ignorePress} />;
}

import { Button } from "@/ui/components/button";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Button3Example(): React.JSX.Element {
  return <Button label="Outline" variant="outline" onPress={ignorePress} />;
}

import { Button } from "@/ui/components/button";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Button1Example(): React.JSX.Element {
  return <Button label="Default" onPress={ignorePress} />;
}

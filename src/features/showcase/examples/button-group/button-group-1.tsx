import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import * as React from "react";

import { ignorePress } from "../example-support";

export function ButtonGroup1Example(): React.JSX.Element {
  return (
    <ButtonGroup accessibilityLabel="Archive or report" className="self-start">
      <Button label="Archive" variant="outline" onPress={ignorePress} />
      <Button label="Report" variant="outline" onPress={ignorePress} />
    </ButtonGroup>
  );
}

import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import * as React from "react";

import { ignorePress } from "../example-support";

export function ButtonGroupDo3Example(): React.JSX.Element {
  return (
    <ButtonGroup accessibilityLabel="View" className="self-start">
      <Button label="Day" variant="outline" size="sm" onPress={ignorePress} />
      <Button label="Week" variant="outline" size="sm" onPress={ignorePress} />
      <Button label="Month" variant="outline" size="sm" onPress={ignorePress} />
    </ButtonGroup>
  );
}

import { Button } from "@/ui/components/button";
import { Tooltip } from "@/ui/components/tooltip";
import * as React from "react";

import { ignorePress } from "../example-support";

export function TooltipDo2Example(): React.JSX.Element {
  return (
    <Tooltip
      content="Only owners can delete a project."
      accessibilityLabel="Delete project, unavailable"
      className="self-start">
      <Button label="Delete project" variant="destructive" disabled onPress={ignorePress} />
    </Tooltip>
  );
}

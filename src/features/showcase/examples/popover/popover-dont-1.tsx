import { Button } from "@/ui/components/button";
import { Popover } from "@/ui/components/popover";
import * as React from "react";
import { Text } from "react-native";

import { ignorePress } from "../example-support";

const CONTENT = <Text className="font-sans text-body text-foreground">Saves the file.</Text>;

export function PopoverDont1Example(): React.JSX.Element {
  return (
    <Popover content={CONTENT} accessibilityLabel="Save help">
      <Button label="Save" variant="outline" onPress={ignorePress} />
    </Popover>
  );
}

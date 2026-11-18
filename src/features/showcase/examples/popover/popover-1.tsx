import { Button } from "@/ui/components/button";
import { Popover } from "@/ui/components/popover";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";
import * as React from "react";

const CONTENT = (
  <View className="gap-1">
    <Text className="font-sans-semibold text-body-lg text-foreground">Dimensions</Text>
    <Text className="font-sans text-body text-muted-foreground">Set the dimensions for the layer.</Text>
  </View>
);

export function Popover1Example(): React.JSX.Element {
  return (
    <Popover content={CONTENT} accessibilityLabel="Dimensions">
      <Button label="Open popover" variant="outline" onPress={ignorePress} />
    </Popover>
  );
}

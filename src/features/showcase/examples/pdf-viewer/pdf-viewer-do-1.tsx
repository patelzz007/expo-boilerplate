import { Button } from "@/ui/components/button";
import * as React from "react";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";

export function PdfViewerDo1Example(): React.JSX.Element {
  return (
    <View className="gap-2">
      <Text className="font-sans-medium text-label text-foreground">Invoice 3182 · PDF · 240 KB</Text>
      <Button label="Open invoice" size="sm" onPress={ignorePress} className="self-start" />
    </View>
  );
}

import { Separator } from "@/ui/components/separator";
import * as React from "react";
import { Text, View } from "react-native";

export function Separator2Example(): React.JSX.Element {
  return (
    <View className="h-5 flex-row items-center gap-4 self-center">
      <Text className="font-sans text-label text-foreground">Blog</Text>
      <Separator orientation="vertical" />
      <Text className="font-sans text-label text-foreground">Docs</Text>
      <Separator orientation="vertical" />
      <Text className="font-sans text-label text-foreground">Source</Text>
    </View>
  );
}

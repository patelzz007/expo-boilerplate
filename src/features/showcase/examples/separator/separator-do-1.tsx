import { Separator } from "@/ui/components/separator";
import * as React from "react";
import { Text, View } from "react-native";

export function SeparatorDo1Example(): React.JSX.Element {
  return (
    <View className="gap-2">
      <Text className="font-sans text-label text-foreground">Notifications</Text>
      <Separator />
      <Text className="font-sans text-label text-foreground">Privacy</Text>
    </View>
  );
}

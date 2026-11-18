import { Text, View } from "react-native";
import { Spinner } from "@/ui/components/spinner";
import * as React from "react";

export function SpinnerDo1Example(): React.JSX.Element {
  return (
    <View className="flex-row items-center gap-2">
      <Spinner variant="muted" accessibilityLabel="Loading invoices" />
      <Text className="font-sans text-label text-muted-foreground">Loading invoices…</Text>
    </View>
  );
}

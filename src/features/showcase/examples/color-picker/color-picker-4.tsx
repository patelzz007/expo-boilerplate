import { ColorPickerAlpha } from "@/ui/components/color-picker";
import * as React from "react";
import { Text, View } from "react-native";

export function ColorPicker4Example(): React.JSX.Element {
  const [color, setColor] = React.useState<string>("#00000080");
  const scrim = React.useMemo(() => ({ backgroundColor: color }), [color]);
  return (
    <View className="gap-3">
      <View className="h-24 justify-center overflow-hidden rounded-card bg-primary">
        <View style={scrim} className="absolute inset-0" />
        <Text className="text-center font-heading text-h3 text-status-foreground">Banner</Text>
      </View>
      <ColorPickerAlpha value={color} onChange={setColor} accessibilityLabel="Scrim opacity" />
    </View>
  );
}

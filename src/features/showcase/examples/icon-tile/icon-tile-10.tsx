import { IconTile } from "@/ui/components/icon-tile";
import FileTextIcon from "lucide-react-native/icons/file-text";
import * as React from "react";
import { Text, View } from "react-native";

export function IconTile10Example(): React.JSX.Element {
  return (
    <View className="flex-row items-center gap-3 rounded-card border border-border p-3">
      <IconTile icon={FileTextIcon} variant="elevated" tone="brand" size="sm" />
      <View className="flex-1 gap-0.5">
        <Text className="font-sans-medium text-label text-foreground">Quarterly report</Text>
        <Text className="font-sans text-caption text-muted-foreground">Updated 2 hours ago by Anna</Text>
      </View>
    </View>
  );
}

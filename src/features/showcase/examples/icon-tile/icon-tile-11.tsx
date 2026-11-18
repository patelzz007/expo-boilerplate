import { IconTile } from "@/ui/components/icon-tile";
import LayoutDashboardIcon from "lucide-react-native/icons/layout-dashboard";
import * as React from "react";
import { Text, View } from "react-native";

export function IconTile11Example(): React.JSX.Element {
  return (
    <View className="gap-3 rounded-card border border-border bg-card p-4">
      <IconTile icon={LayoutDashboardIcon} variant="elevated" tone="brand" size="lg" />
      <View className="gap-1">
        <Text className="font-sans-medium text-label text-foreground">Unified dashboard</Text>
        <Text className="font-sans text-caption text-muted-foreground">
          Track every project, deployment and metric from a single workspace.
        </Text>
      </View>
    </View>
  );
}

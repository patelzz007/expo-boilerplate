import { Icon } from "@/ui/components/icon";
import { IconStack } from "@/ui/components/icon-stack";
import PackageIcon from "lucide-react-native/icons/package";
import * as React from "react";
import { Text, View } from "react-native";

// The smallest stack, as the media of an outlined row.
export function IconStack6Example(): React.JSX.Element {
  return (
    <View className="flex-row items-center gap-3 rounded-card border border-border p-3">
      <IconStack tone="primary" size="xs">
        <Icon icon={PackageIcon} size="xs" colorClassName="accent-primary" />
      </IconStack>
      <View className="flex-1 gap-0.5">
        <Text className="font-sans-medium text-label text-foreground">Registry package ready</Text>
        <Text className="font-sans text-caption text-muted-foreground">
          Use IconStack as rich media inside compact rows.
        </Text>
      </View>
    </View>
  );
}

import BadgeCheckIcon from "lucide-react-native/icons/badge-check";
import { Icon } from "@/ui/components/icon";
import { Tooltip } from "@/ui/components/tooltip";
import * as React from "react";
import { Text, View } from "react-native";

const RICH = (
  <View className="gap-1">
    <Text className="font-sans-semibold text-caption text-background">Verified</Text>
    <Text className="font-sans text-caption text-background">We checked that acme.com belongs to this team.</Text>
  </View>
);

export function Tooltip7Example(): React.JSX.Element {
  return (
    <View className="flex-row items-center gap-1.5">
      <Text className="font-sans text-body text-foreground">acme.com, verified domain</Text>
      <Tooltip
        content="Verified: we checked that acme.com belongs to this team."
        richContent={RICH}
        accessibilityLabel="Verified">
        <Icon icon={BadgeCheckIcon} size="sm" colorClassName="accent-success" />
      </Tooltip>
    </View>
  );
}

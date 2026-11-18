import ZapIcon from "lucide-react-native/icons/zap";
import { Button } from "@/ui/components/button";
import { HoverCard } from "@/ui/components/hover-card";
import { Icon } from "@/ui/components/icon";
import * as React from "react";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";

const CONTENT = (
  <View className="flex-row gap-3">
    <Icon icon={ZapIcon} size="md" colorClassName="accent-warning" />
    <View className="flex-1 gap-1">
      <Text className="font-sans-semibold text-body-lg text-foreground">Instant deploys</Text>
      <Text className="font-sans text-body text-muted-foreground">Every push goes live in under 10 seconds.</Text>
    </View>
  </View>
);

export function HoverCard4Example(): React.JSX.Element {
  return (
    <HoverCard content={CONTENT} accessibilityLabel="Instant deploys">
      <Button label="Instant deploys" icon={ZapIcon} variant="outline" onPress={ignorePress} />
    </HoverCard>
  );
}

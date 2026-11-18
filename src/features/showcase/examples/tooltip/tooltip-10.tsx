import LockIcon from "lucide-react-native/icons/lock";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { HoverCard } from "@/ui/components/hover-card";
import { IconButton } from "@/ui/components/icon-button";
import * as React from "react";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";

const CONTENT = (
  <View className="gap-2">
    <View className="flex-row items-center gap-2">
      <Text className="font-sans-semibold text-body-lg text-foreground">Version history</Text>
      <Badge label="Pro" tone="info" size="sm" />
    </View>
    <Text className="font-sans text-body text-muted-foreground">
      Go back to any version of a file from the last 90 days.
    </Text>
    <Button label="Upgrade to Pro" size="sm" onPress={ignorePress} />
  </View>
);

export function Tooltip10Example(): React.JSX.Element {
  return (
    <HoverCard content={CONTENT} accessibilityLabel="Version history">
      <IconButton icon={LockIcon} label="Version history (Pro)" variant="secondary" onPress={ignorePress} />
    </HoverCard>
  );
}

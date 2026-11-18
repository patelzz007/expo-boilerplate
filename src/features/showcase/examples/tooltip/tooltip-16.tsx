import BellIcon from "lucide-react-native/icons/bell";
import { Button } from "@/ui/components/button";
import { HoverCard } from "@/ui/components/hover-card";
import { IconButton } from "@/ui/components/icon-button";
import * as React from "react";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";

const CONTENT = (
  <View className="gap-2">
    <Text className="font-sans text-body text-foreground">You have 5 unread notifications.</Text>
    <Button label="View all" variant="link" size="sm" onPress={ignorePress} className="self-start" />
  </View>
);

export function Tooltip16Example(): React.JSX.Element {
  return (
    <HoverCard content={CONTENT} accessibilityLabel="Unread notifications" size="md">
      <View>
        <IconButton icon={BellIcon} label="Notifications, 5 unread" variant="ghost" onPress={ignorePress} />
        <View className="absolute top-2 right-2 size-2 rounded-full bg-destructive" />
      </View>
    </HoverCard>
  );
}

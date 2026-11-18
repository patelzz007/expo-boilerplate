import BellIcon from "lucide-react-native/icons/bell";
import { CountBadge } from "@/ui/components/count-badge";
import { IconButton } from "@/ui/components/icon-button";
import { Tooltip } from "@/ui/components/tooltip";
import * as React from "react";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";

const RICH = (
  <View className="gap-1">
    <Text className="font-sans-semibold text-caption text-background">3 new notifications</Text>
    <Text className="font-sans text-caption text-background">Ava commented on your post</Text>
    <Text className="font-sans text-caption text-background">Deploy to production finished</Text>
    <Text className="font-sans text-caption text-background">Ben invited you to Design</Text>
  </View>
);

export function Tooltip5Example(): React.JSX.Element {
  return (
    <Tooltip
      content="3 new: Ava commented, a deploy finished, Ben invited you."
      richContent={RICH}
      accessibilityLabel="Notifications"
      asChild>
      <View>
        <IconButton icon={BellIcon} label="Notifications" variant="secondary" onPress={ignorePress} />
        <CountBadge count={3} className="absolute -top-1 -right-1" />
      </View>
    </Tooltip>
  );
}

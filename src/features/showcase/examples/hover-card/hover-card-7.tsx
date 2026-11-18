import { HoverCard } from "@/ui/components/hover-card";
import * as React from "react";
import { Pressable, Text, View } from "react-native";

import { ignorePress } from "../example-support";

const ZONES: readonly { readonly zone: string; readonly time: string }[] = [
  { zone: "UTC", time: "Sun, 15 Nov 2026, 09:42" },
  { zone: "New York", time: "Sun, 15 Nov 2026, 04:42" },
  { zone: "Tokyo", time: "Sun, 15 Nov 2026, 18:42" },
];

const TIME_CONTENT = (
  <View className="gap-2">
    {ZONES.map((entry): React.JSX.Element => (
      <View key={entry.zone} className="flex-row justify-between gap-3">
        <Text className="font-sans text-body text-muted-foreground">{entry.zone}</Text>
        <Text className="font-mono text-body text-foreground">{entry.time}</Text>
      </View>
    ))}
  </View>
);

export function HoverCard7Example(): React.JSX.Element {
  return (
    <View className="flex-row flex-wrap items-center">
      <Text className="font-sans text-body text-foreground">Deployed </Text>
      <HoverCard content={TIME_CONTENT} accessibilityLabel="Deploy time in time zones">
        <Pressable accessibilityRole="button" accessibilityLabel="3 hours ago" onLongPress={ignorePress}>
          <Text className="border-b border-dashed border-muted-foreground font-sans text-body text-foreground">
            3 hours ago
          </Text>
        </Pressable>
      </HoverCard>
      <Text className="font-sans text-body text-foreground"> by Ava.</Text>
    </View>
  );
}

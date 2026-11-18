import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { Popover } from "@/ui/components/popover";
import * as React from "react";
import { Pressable, Text, View } from "react-native";

import { ignorePress } from "../example-support";

const PERSON_CONTENT = (
  <View className="gap-3">
    <View className="flex-row items-center gap-3">
      <Avatar name="Ava Patel" imageUrl={null} size="lg" />
      <View className="flex-1 gap-0.5">
        <Text className="font-sans-semibold text-body-lg text-foreground">Ava Patel</Text>
        <Text className="font-sans text-body text-muted-foreground">@avapatel</Text>
      </View>
    </View>
    <Text className="font-sans text-body text-foreground">Design systems at Acme. Coffee, type and good defaults.</Text>
    <View className="flex-row gap-4">
      <Text className="font-sans text-body text-muted-foreground">1,284 followers</Text>
      <Text className="font-sans text-body text-muted-foreground">312 following</Text>
    </View>
  </View>
);

export function Popover6Example(): React.JSX.Element {
  const content = (
    <View className="gap-3">
      {PERSON_CONTENT}
      <Button label="Follow" size="sm" onPress={ignorePress} />
    </View>
  );
  return (
    <Popover content={content} accessibilityLabel="Ava Patel's profile" size="lg">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ava Patel"
        className="flex-row items-center gap-2 rounded-full border border-border px-2 py-1 active:bg-muted">
        <Avatar name="Ava Patel" imageUrl={null} size="sm" />
        <Text className="font-sans-medium text-body text-foreground">@avapatel</Text>
      </Pressable>
    </Popover>
  );
}

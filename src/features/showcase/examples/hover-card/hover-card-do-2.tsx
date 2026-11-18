import { Button } from "@/ui/components/button";
import { HoverCard } from "@/ui/components/hover-card";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";
import * as React from "react";

const CONTENT = (
  <View className="gap-1">
    <Text className="font-sans-semibold text-body-lg text-foreground">Next.js</Text>
    <Text className="font-sans text-body text-muted-foreground">The React framework, by Vercel.</Text>
  </View>
);

export function HoverCardDo2Example(): React.JSX.Element {
  return (
    <HoverCard content={CONTENT} accessibilityLabel="Next.js">
      <Button label="@nextjs" variant="outline" onPress={ignorePress} />
    </HoverCard>
  );
}

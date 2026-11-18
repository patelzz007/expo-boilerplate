import { HoverCard } from "@/ui/components/hover-card";
import * as React from "react";
import { Pressable, Text } from "react-native";

const CONTENT = <Text className="font-sans text-body text-foreground">Next.js: the React framework, by Vercel.</Text>;

export function HoverCardDont2Example(): React.JSX.Element {
  return (
    <HoverCard content={CONTENT} accessibilityLabel="Next.js">
      <Pressable accessibilityRole="button" accessibilityLabel="Next.js">
        <Text className="font-sans text-body text-foreground">Next.js</Text>
      </Pressable>
    </HoverCard>
  );
}

import { Bubble } from "@/ui/components/bubble";
import { Message } from "@/ui/components/message";
import * as React from "react";
import { View } from "react-native";

export function MessageDo1Example(): React.JSX.Element {
  return (
    <View className="w-full gap-2">
      <Message author="Ava Patel">
        <Bubble text="Standup moved to 10." />
      </Message>
      <Message author="Leo Kim">
        <Bubble text="Works for me." />
      </Message>
    </View>
  );
}

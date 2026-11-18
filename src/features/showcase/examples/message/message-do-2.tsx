import { Bubble } from "@/ui/components/bubble";
import { Message } from "@/ui/components/message";
import * as React from "react";
import { Text } from "react-native";

export function MessageDo2Example(): React.JSX.Element {
  return (
    <Message
      variant="sent"
      timestamp="10:04"
      footer={<Text className="font-sans text-caption text-muted-foreground">Read</Text>}>
      <Bubble variant="sent" text="Sent the contract." />
    </Message>
  );
}

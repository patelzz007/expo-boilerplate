import { Bubble } from "@/ui/components/bubble";
import { Message } from "@/ui/components/message";
import * as React from "react";
import { Text } from "react-native";

export function MessageDont2Example(): React.JSX.Element {
  return (
    <Message variant="sent" footer={<Text className="font-sans-bold text-body-lg text-foreground">READ AT 10:04</Text>}>
      <Bubble variant="sent" text="Sent the contract." />
    </Message>
  );
}

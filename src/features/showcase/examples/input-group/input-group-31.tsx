import { InputGroup } from "@/ui/components/input-group";
import * as React from "react";
import { Text } from "react-native";

export function InputGroup31Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("240.00");
  return (
    <InputGroup
      value={value}
      onChange={setValue}
      leadingText="€"
      keyboardType="decimal-pad"
      accessibilityLabel="Amount"
      footer={<Text className="px-1 font-sans text-caption text-muted-foreground">Fees are added at checkout.</Text>}
    />
  );
}

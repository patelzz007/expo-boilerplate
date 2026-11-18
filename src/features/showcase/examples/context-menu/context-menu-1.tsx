import { ContextMenu } from "@/ui/components/context-menu";
import type { DropdownMenuItemData } from "@/ui/components/dropdown-menu";
import * as React from "react";
import { Text, View } from "react-native";

const ITEMS: readonly DropdownMenuItemData<string>[] = [
  { value: "back", label: "Back" },
  { value: "forward", label: "Forward", disabled: true },
  { value: "reload", label: "Reload" },
];
const AREA = "Long press here";

function Area(): React.JSX.Element {
  return (
    <View className="h-32 items-center justify-center rounded-card border border-dashed border-input">
      <Text className="font-sans text-body text-muted-foreground">{AREA}</Text>
    </View>
  );
}

export function ContextMenu1Example(): React.JSX.Element {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <View className="gap-2">
      <ContextMenu title="Page" items={ITEMS} onSelect={setPicked}>
        <Area />
      </ContextMenu>
      <Text className="font-sans text-body text-muted-foreground">
        {picked === null ? "Nothing chosen yet." : `Chose: ${picked}`}
      </Text>
    </View>
  );
}

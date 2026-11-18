import { ContextMenu } from "@/ui/components/context-menu";
import type { DropdownMenuItemData } from "@/ui/components/dropdown-menu";
import * as React from "react";
import { Text, View } from "react-native";

const AREA = "Long press here";

function Area(): React.JSX.Element {
  return (
    <View className="h-32 items-center justify-center rounded-card border border-dashed border-input">
      <Text className="font-sans text-body text-muted-foreground">{AREA}</Text>
    </View>
  );
}

const ITEMS: readonly DropdownMenuItemData<string>[] = [{ value: "delete", label: "Delete", variant: "destructive" }];

export function ContextMenuDont1Example(): React.JSX.Element {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <View className="gap-2">
      <ContextMenu title="Message" items={ITEMS} onSelect={setPicked}>
        <Area />
      </ContextMenu>
      <Text className="font-sans text-body text-muted-foreground">
        {picked === null ? "Delete is only in the long press menu." : "Deleted."}
      </Text>
    </View>
  );
}

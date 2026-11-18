import { DropdownMenu, type DropdownMenuItemData } from "@/ui/components/dropdown-menu";
import * as React from "react";
import { Text, View } from "react-native";

const ITEMS: readonly DropdownMenuItemData<string>[] = [
  { value: "profile", label: "Profile", group: "My Account" },
  { value: "billing", label: "Billing", group: "My Account" },
  { value: "settings", label: "Settings", group: "My Account" },
  { value: "team", label: "Team" },
  { value: "api", label: "API", disabled: true },
];

export function DropdownMenu1Example(): React.JSX.Element {
  const [picked, setPicked] = React.useState<string | null>(null);
  const choose = React.useCallback((value: string): void => {
    setPicked(value);
  }, []);
  return (
    <View className="gap-2">
      <DropdownMenu label="Open menu" items={ITEMS} onSelect={choose} />
      <Text className="font-sans text-body text-muted-foreground">
        {picked === null ? "Nothing chosen yet." : `Chose: ${picked}`}
      </Text>
    </View>
  );
}

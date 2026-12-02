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

const PEOPLE: readonly string[] = ["Ava Patel", "Ben Ortiz"];
const THEMES: readonly string[] = ["Light", "Dark", "System"];

export function ContextMenu7Example(): React.JSX.Element {
  const [person, setPerson] = React.useState("Ava Patel");
  const [theme, setTheme] = React.useState("System");
  const items: readonly DropdownMenuItemData<string>[] = [
    ...PEOPLE.map((name: string): DropdownMenuItemData<string> => ({
      value: `person:${name}`,
      label: name,
      kind: "radio",
      checked: name === person,
      group: "People",
    })),
    ...THEMES.map((name: string): DropdownMenuItemData<string> => ({
      value: `theme:${name}`,
      label: name,
      kind: "radio",
      checked: name === theme,
      group: "Theme",
    })),
  ];
  const choose = React.useCallback((value: string): void => {
    // "person:Ava Patel" → the kind before the first colon, the name after it.
    const [kind, ...rest] = value.split(":");
    const name = rest.join(":");
    if (kind === "person") {
      setPerson(name);
    } else {
      setTheme(name);
    }
  }, []);
  return (
    <ContextMenu title="Settings" items={items} onSelect={choose}>
      <Area />
    </ContextMenu>
  );
}

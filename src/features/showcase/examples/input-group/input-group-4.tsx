import SearchIcon from "lucide-react-native/icons/search";
import { InputGroup } from "@/ui/components/input-group";
import * as React from "react";

export function InputGroup4Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  return (
    <InputGroup
      value={value}
      onChange={setValue}
      leadingIcon={SearchIcon}
      placeholder="Search…"
      accessibilityLabel="Search"
    />
  );
}

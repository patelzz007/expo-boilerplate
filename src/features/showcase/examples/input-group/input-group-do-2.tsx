import XIcon from "lucide-react-native/icons/x";
import { IconButton } from "@/ui/components/icon-button";
import { InputGroup } from "@/ui/components/input-group";
import * as React from "react";

export function InputGroupDo2Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("");
  const clear = React.useCallback((): void => {
    setValue("");
  }, []);
  return (
    <InputGroup
      value={value}
      onChange={setValue}
      accessibilityLabel="Search"
      trailing={<IconButton icon={XIcon} label="Clear the search" variant="ghost" size="sm" onPress={clear} />}
    />
  );
}

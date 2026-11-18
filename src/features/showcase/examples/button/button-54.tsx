import SearchIcon from "lucide-react-native/icons/search";
import { IconButton } from "@/ui/components/icon-button";
import { Tooltip } from "@/ui/components/tooltip";
import * as React from "react";

import { ignorePress } from "../example-support";

/** The search's shortcut on a hardware keyboard. */
const SHORTCUT: readonly string[] = ["⌘", "K"];

export function Button54Example(): React.JSX.Element {
  return (
    <Tooltip
      content="Search"
      shortcut={SHORTCUT}
      accessibilityLabel="Search, shortcut Command K"
      asChild
      className="self-start">
      <IconButton icon={SearchIcon} label="Search" onPress={ignorePress} />
    </Tooltip>
  );
}

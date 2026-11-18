import { Icon } from "@/ui/components/icon";
import { Marker, MarkerContent, MarkerIcon } from "@/ui/components/marker";
import TerminalIcon from "lucide-react-native/icons/terminal";
import * as React from "react";

// "This one" leans on the glyph, which screen readers never hear.
const LINE = "Ran this one";

export function MarkerDont1Example(): React.JSX.Element {
  return (
    <Marker>
      <MarkerIcon>
        <Icon icon={TerminalIcon} size="sm" colorClassName="accent-muted-foreground" />
      </MarkerIcon>
      <MarkerContent>{LINE}</MarkerContent>
    </Marker>
  );
}

import ChevronDownIcon from "lucide-react-native/icons/chevron-down";
import { Button } from "@/ui/components/button";
import { ButtonGroup, ButtonGroupSeparator } from "@/ui/components/button-group";
import { DropdownMenu } from "@/ui/components/dropdown-menu";
import * as React from "react";

import { ignorePress } from "../example-support";

const OPTIONS = [{ value: "draft", label: "Save as draft" }];

export function ButtonGroupDo1Example(): React.JSX.Element {
  return (
    <ButtonGroup accessibilityLabel="Save" className="self-start">
      <Button label="Save" onPress={ignorePress} />
      <ButtonGroupSeparator tone="primary" />
      <DropdownMenu
        label="More save options"
        variant="primary"
        size="icon"
        icon={ChevronDownIcon}
        items={OPTIONS}
        onSelect={ignorePress}
      />
    </ButtonGroup>
  );
}

import ShieldCheckIcon from "lucide-react-native/icons/shield-check";
import { Icon } from "@/ui/components/icon";
import { InputGroup } from "@/ui/components/input-group";
import { Tooltip } from "@/ui/components/tooltip";
import * as React from "react";

export function InputGroup22Example(): React.JSX.Element {
  const [value, setValue] = React.useState<string>("https://acme.com/billing");
  return (
    <InputGroup
      value={value}
      onChange={setValue}
      editable={false}
      accessibilityLabel="Address"
      leading={
        <Tooltip content="Secure connection: the certificate is valid." accessibilityLabel="Secure connection">
          <Icon icon={ShieldCheckIcon} size="sm" colorClassName="accent-success" />
        </Tooltip>
      }
    />
  );
}

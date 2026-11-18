import SettingsIcon from "lucide-react-native/icons/settings";
import { Button } from "@/ui/components/button";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Button20Example(): React.JSX.Element {
  return <Button label="Settings" variant="ghost" icon={SettingsIcon} onPress={ignorePress} />;
}

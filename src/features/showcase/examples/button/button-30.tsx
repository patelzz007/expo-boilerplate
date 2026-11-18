import ZapIcon from "lucide-react-native/icons/zap";
import { Button } from "@/ui/components/button";
import * as React from "react";

import { ignorePress } from "../example-support";

export function Button30Example(): React.JSX.Element {
  return <Button label="Upgrade now" size="lg" icon={ZapIcon} onPress={ignorePress} />;
}

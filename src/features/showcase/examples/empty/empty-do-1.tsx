import { Button } from "@/ui/components/button";
import { EmptyState } from "@/ui/components/empty";
import FolderIcon from "lucide-react-native/icons/folder";
import * as React from "react";

import { ignorePress } from "../example-support";

export function EmptyDo1Example(): React.JSX.Element {
  return (
    <EmptyState
      variant="plain"
      align="center"
      icon={FolderIcon}
      title="No projects yet"
      message="Create a project to start tracking your work.">
      <Button label="Create project" size="sm" onPress={ignorePress} />
    </EmptyState>
  );
}

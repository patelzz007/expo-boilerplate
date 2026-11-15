// The drawer's groups for this session (the drawer and the command palette read the same list): the menu
// filtered by the session's capabilities (its demo role's) and the flags that are on.

import * as React from "react";

import { useCapabilities } from "../authorization/facade";
import { drawerGroupsFor, enabledDrawerFeatureFlags, type DrawerGroup } from "./drawer-destinations";

export function useDrawerGroups(): readonly DrawerGroup[] {
  const capabilities = useCapabilities();
  return React.useMemo(
    (): readonly DrawerGroup[] =>
      drawerGroupsFor({ capabilities, enabledFeatureFlags: enabledDrawerFeatureFlags({ developmentBuild: __DEV__ }) }),
    [capabilities]
  );
}

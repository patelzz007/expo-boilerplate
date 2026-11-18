// The drawer's groups for this session (the drawer and the command palette read the same list): the menu
// filtered by the session's capabilities (its demo role's) and the flags that are on (the showcase: lib/env.ts).

import * as React from "react";

import { MOBILE_ANALYTICS_FEATURE, useFeatureFlag } from "../../contexts/feature-flags";
import { useReadyRuntime } from "../../runtime/runtime-context";
import { useCapabilities } from "../authorization/facade";
import { drawerGroupsFor, enabledDrawerFeatureFlags, type DrawerGroup } from "./drawer-destinations";

export function useDrawerGroups(): readonly DrawerGroup[] {
  const capabilities = useCapabilities();
  const { showcase } = useReadyRuntime().env;
  // The Analytics link follows its feature flag, as its tab does.
  const mobileAnalytics = useFeatureFlag(MOBILE_ANALYTICS_FEATURE);
  return React.useMemo(
    (): readonly DrawerGroup[] =>
      drawerGroupsFor({ capabilities, enabledFeatureFlags: enabledDrawerFeatureFlags({ showcase, mobileAnalytics }) }),
    [capabilities, mobileAnalytics, showcase]
  );
}

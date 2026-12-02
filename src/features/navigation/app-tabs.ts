// The (app) group's tabs, in the order the tab bar shows them: one entry per
// route directly inside src/app/(app) (a file, or a folder with its own stack). The tabs layout declares its
// screens from this list and the tab bar takes each tab's title and icon from
// it, so a tab is added, renamed or reordered here and nowhere else.

import ChartColumnIcon from "lucide-react-native/icons/chart-column";
import HouseIcon from "lucide-react-native/icons/house";
import SearchIcon from "lucide-react-native/icons/search";
import SettingsIcon from "lucide-react-native/icons/settings";
import UserIcon from "lucide-react-native/icons/user";

import type { LucideIcon } from "@/ui/components/icon";
import { MOBILE_ANALYTICS_FEATURE, type FeatureFlagKey } from "../../contexts/feature-flags";
import { ROUTES, type AppRoute } from "../../runtime/routes";

/** A tab's route name inside src/app/(app): Home is the `(home)` group, its own stack at "/". */
export type AppTabName = "(home)" | "analytics" | "search" | "profile" | "settings";

export interface AppTab {
  readonly name: AppTabName;
  readonly title: string;
  readonly icon: LucideIcon;
  /** Where the tab lives (the drawer links to it). */
  readonly route: AppRoute;
  /** The feature flag the tab sits behind: while it is off, its button and drawer link are hidden. */
  readonly featureFlag?: FeatureFlagKey;
}

export const APP_TABS: readonly AppTab[] = [
  { name: "(home)", title: "Home", icon: HouseIcon, route: ROUTES.home },
  {
    name: "analytics",
    title: "Analytics",
    icon: ChartColumnIcon,
    route: ROUTES.analytics,
    featureFlag: MOBILE_ANALYTICS_FEATURE,
  },
  { name: "search", title: "Search", icon: SearchIcon, route: ROUTES.search },
  { name: "profile", title: "Profile", icon: UserIcon, route: ROUTES.profile },
  { name: "settings", title: "Settings", icon: SettingsIcon, route: ROUTES.settings },
];

/**
 * The other route folders directly inside src/app/(app): screens of the tab navigator with no tab of their own
 * (the tab bar shows only {@link APP_TABS}). Each must still be declared as a tab screen: expo-router's tab
 * navigator does not focus a route it was not given (a push only preloads it, and the person stays where they
 * were), so a folder missing here can never be opened. `showcase` is the component showcase (features/showcase).
 */
export const APP_UNTABBED_SCREENS: readonly string[] = ["showcase"];

const APP_TABS_BY_NAME: ReadonlyMap<string, AppTab> = new Map(
  APP_TABS.map((tab: AppTab): [string, AppTab] => [tab.name, tab])
);

/** The tab a navigator route belongs to; `undefined` for a route that is not a tab. */
export function appTabOf(routeName: string): AppTab | undefined {
  return APP_TABS_BY_NAME.get(routeName);
}

/** Whether a tab is offered: it carries no flag, or its flag is on. */
export function isTabOffered(tab: AppTab, enabledFeatureFlags: readonly FeatureFlagKey[]): boolean {
  return tab.featureFlag === undefined || enabledFeatureFlags.includes(tab.featureFlag);
}

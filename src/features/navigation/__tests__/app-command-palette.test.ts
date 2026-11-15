import HouseIcon from "lucide-react-native/icons/house";
import ShieldCheckIcon from "lucide-react-native/icons/shield-check";

import type { CommandPaletteGroup } from "@/ui/components/command-palette";
import { COMMAND_PALETTE_COPY, commandGroupsOf } from "../app-command-palette";
import { drawerGroupsFor, type DrawerGroup, type DrawerScreen } from "../drawer-destinations";

/** The menu as a session without capabilities sees it: the tabs, then Account and Preferences. */
const GROUPS: readonly DrawerGroup[] = drawerGroupsFor({ capabilities: [], enabledFeatureFlags: [] });

describe("commandGroupsOf", () => {
  it("leads with the tabs on neutral tiles, then the drawer's sections in their tones, each described by its screen", () => {
    const groups = commandGroupsOf(GROUPS, jest.fn());

    expect(groups.map((group: CommandPaletteGroup): string => group.title)).toEqual([
      COMMAND_PALETTE_COPY.goTo,
      "Account",
      "Preferences",
    ]);
    expect(groups.at(0)?.items.every((item): boolean => item.tone === "neutral")).toBe(true);
    expect(groups.at(0)?.items.at(0)?.icon).toBe(HouseIcon);
    expect(groups.at(1)?.items.at(0)).toMatchObject({
      label: "Security",
      tone: "blue",
      icon: ShieldCheckIcon,
      description: "Your password and sign-in",
      testID: "command-security",
    });
  });

  it("opens a command's screen", () => {
    const open = jest.fn<undefined, [DrawerScreen]>();
    commandGroupsOf(GROUPS, open).at(1)?.items.at(0)?.onSelect();

    expect(open).toHaveBeenCalledWith(expect.objectContaining({ route: "/settings/security", isTab: false }));
  });
});

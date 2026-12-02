import HouseIcon from "lucide-react-native/icons/house";
import ShieldCheckIcon from "lucide-react-native/icons/shield-check";

import { PERMISSION, type CapabilitySlug, type SidebarMenuData, type SidebarMenuItem } from "@/shared";
import { ROUTES } from "../../../runtime/routes";
import { APP_TABS } from "../app-tabs";
import {
  compileDrawerMenu,
  destinationsOf,
  drawerGroupsFor,
  drawerHeadingOf,
  enabledDrawerFeatureFlags,
  holdsScreen,
  isTabRoot,
  MAX_DRAWER_DEPTH,
  type DrawerAccess,
  type DrawerGroup,
  type DrawerNode,
  type DrawerScreen,
} from "../drawer-destinations";

const DEVICES = PERMISSION.SESSION.LIST;
const PDFS = PERMISSION.REPORT.READ;
const SCANNER = PERMISSION.REDEMPTION.CREATE;
const DEVTOOLS = PERMISSION.DEVTOOLS.READ;

const EVERYTHING: DrawerAccess = {
  capabilities: [DEVICES, PDFS, SCANNER, DEVTOOLS],
  enabledFeatureFlags: ["showcase", "mobile-analytics"],
};

/** A session's access; analytics is on, as its sample flag is. */
function accessWith(
  capabilities: readonly CapabilitySlug[],
  enabledFeatureFlags: DrawerAccess["enabledFeatureFlags"] = ["mobile-analytics"]
): DrawerAccess {
  return { capabilities, enabledFeatureFlags };
}

/** Each group's title ("tabs" for the untitled block) with the routes it opens. */
function outline(groups: readonly DrawerGroup[]): readonly (readonly [string, readonly string[]])[] {
  return groups.map((group: DrawerGroup): readonly [string, readonly string[]] => [
    group.heading === null ? "tabs" : group.heading.title,
    destinationsOf(group.nodes).map((screen: DrawerScreen): string => screen.route),
  ]);
}

/** A menu of one section holding `items`, around the real menu's shape. */
function menuOf(items: readonly SidebarMenuItem[]): SidebarMenuData {
  return {
    header: { title: "App", subtitle: "Menu" },
    sections: [{ title: "Account", labelKey: "account", color: "blue", items: [...items] }],
    bottomItems: [],
  };
}

/** A chain of `levels` branches down to Security, each the only child of the one above. */
function chainOf(levels: number): SidebarMenuItem {
  const leaf: SidebarMenuItem = {
    title: "Security",
    labelKey: "security",
    url: "/settings/security",
    icon: "ShieldCheck",
  };
  return Array.from({ length: levels - 1 }).reduce<SidebarMenuItem>(
    (child: SidebarMenuItem, _unused, position: number): SidebarMenuItem => ({
      title: `Level ${String(levels - 1 - position)}`,
      labelKey: "level",
      url: "",
      icon: "Settings",
      children: [child],
    }),
    leaf
  );
}

/** How many levels a node spans, down its first children. */
function depthOf(node: DrawerNode | undefined): number {
  return node === undefined ? 0 : 1 + (node.kind === "branch" ? depthOf(node.children.at(0)) : 0);
}

describe("the drawer's menu (mobile-drawer-items.json)", () => {
  it("leads with the five tabs, untitled, in the tab bar's order and with its glyphs, switched to rather than pushed", () => {
    const [tabs] = drawerGroupsFor(accessWith([]));
    const screens = destinationsOf(tabs?.nodes ?? []);

    expect(tabs?.heading).toBeNull();
    expect(screens.map((screen: DrawerScreen): string => screen.route)).toStrictEqual(APP_TABS.map((tab) => tab.route));
    expect(screens.map((screen: DrawerScreen) => screen.icon)).toStrictEqual(APP_TABS.map((tab) => tab.icon));
    expect(screens.every((screen: DrawerScreen): boolean => screen.isTab)).toBe(true);
    expect(screens.at(0)?.icon).toBe(HouseIcon);
  });

  it("shows a session holding nothing only what needs nothing: no devices, documents or gallery", () => {
    expect(outline(drawerGroupsFor(accessWith([])))).toStrictEqual([
      ["tabs", ["/", "/analytics", "/search", "/profile", "/settings"]],
      ["Account", ["/settings/security"]],
      ["Preferences", ["/settings/notification-settings", "/settings/appearance", "/settings/app-lock"]],
    ]);
  });

  it("shows everything to a session holding every capability, the gallery with the developer tools on", () => {
    expect(outline(drawerGroupsFor(EVERYTHING))).toStrictEqual([
      ["tabs", ["/", "/analytics", "/search", "/profile", "/settings"]],
      ["Account", ["/settings/security", "/settings/devices"]],
      ["Preferences", ["/settings/notification-settings", "/settings/appearance", "/settings/app-lock"]],
      ["Documents", ["/settings/pdf-viewer", "/settings/qr-scanner"]],
      ["Developer", ["/showcase"]],
    ]);
  });

  it("gives each titled section its tone", () => {
    expect(drawerGroupsFor(EVERYTHING).map((group: DrawerGroup) => group.heading?.tone ?? null)).toStrictEqual([
      null,
      "blue",
      "purple",
      "blue",
      "amber",
    ]);
  });

  it("gates each document on its own capability", () => {
    expect(outline(drawerGroupsFor(accessWith([SCANNER])))).toContainEqual(["Documents", ["/settings/qr-scanner"]]);
    expect(outline(drawerGroupsFor(accessWith([PDFS])))).toContainEqual(["Documents", ["/settings/pdf-viewer"]]);
  });

  it("lists the gallery only with DEVTOOLS READ and the developer tools on", () => {
    const titlesOf = (access: DrawerAccess): readonly string[] =>
      outline(drawerGroupsFor(access)).map(([title]) => title);

    expect(titlesOf(accessWith([DEVTOOLS], ["showcase"]))).toContain("Developer");
    expect(titlesOf(accessWith([DEVTOOLS]))).not.toContain("Developer");
    expect(titlesOf(accessWith([], ["showcase"]))).not.toContain("Developer");
  });

  it("lists the showcase straight under Developer, one level deep", () => {
    const developer = drawerGroupsFor(EVERYTHING).find(
      (group: DrawerGroup): boolean => group.heading?.title === "Developer"
    );

    expect(depthOf(developer?.nodes.at(0))).toBe(1);
    expect(developer?.nodes.at(0)).toMatchObject({ kind: "screen", route: ROUTES.showcase });
  });
});

describe("nesting", () => {
  it(`folds branches up to ${String(MAX_DRAWER_DEPTH)} levels deep, the screen at the bottom`, () => {
    const [group] = drawerGroupsFor(accessWith([]), compileDrawerMenu(menuOf([chainOf(MAX_DRAWER_DEPTH)])));

    expect(depthOf(group?.nodes.at(0))).toBe(MAX_DRAWER_DEPTH);
    expect(destinationsOf(group?.nodes ?? []).map((screen: DrawerScreen) => screen.icon)).toStrictEqual([
      ShieldCheckIcon,
    ]);
  });

  it("refuses a menu nested deeper, when it loads", () => {
    expect(() => compileDrawerMenu(menuOf([chainOf(MAX_DRAWER_DEPTH + 1)]))).toThrow(/nests up to 6/u);
  });

  it("keeps a branch only while a screen under it is visible, filtering every level by its capabilities", () => {
    const gated: SidebarMenuItem = {
      title: "Places",
      labelKey: "places",
      url: "",
      icon: "Smartphone",
      children: [
        {
          title: "Deeper",
          labelKey: "deeper",
          url: "",
          icon: "Smartphone",
          children: [{ title: "Devices", labelKey: "devices", url: "/settings/devices", icon: "Smartphone" }],
        },
      ],
    };
    const menu = compileDrawerMenu(menuOf([gated]));

    expect(drawerGroupsFor(accessWith([]), menu)).toStrictEqual([]);
    expect(
      destinationsOf(drawerGroupsFor(accessWith([DEVICES]), menu).at(0)?.nodes ?? []).map(
        (screen: DrawerScreen): string => screen.route
      )
    ).toStrictEqual(["/settings/devices"]);
  });

  it("knows which branches hold the screen on show", () => {
    const [group] = drawerGroupsFor(accessWith([]), compileDrawerMenu(menuOf([chainOf(3)])));
    const top = group?.nodes.at(0);

    expect(top === undefined ? false : holdsScreen(top, "/settings/security")).toBe(true);
    expect(top === undefined ? true : holdsScreen(top, "/settings/devices")).toBe(false);
  });
});

describe("checks made when the menu loads", () => {
  it.each([
    [
      "a route the app does not have",
      [{ title: "Nowhere", labelKey: "nowhere", url: "/settings/nowhere", icon: "Settings" }],
    ],
    [
      "an icon the app does not bundle",
      [{ title: "Security", labelKey: "security", url: "/settings/security", icon: "Rocket" }],
    ],
    ["no icon", [{ title: "Security", labelKey: "security", url: "/settings/security" }]],
    [
      "an unknown feature flag",
      [
        {
          title: "Security",
          labelKey: "security",
          url: "/settings/security",
          icon: "ShieldCheck",
          featureFlag: "beta",
        },
      ],
    ],
    ["a branch with no children", [{ title: "Empty", labelKey: "empty", url: "", icon: "Settings" }]],
    [
      "a screen with children",
      [
        {
          title: "Security",
          labelKey: "security",
          url: "/settings/security",
          icon: "ShieldCheck",
          children: [chainOf(1)],
        },
      ],
    ],
  ])("refuses %s", (_case: string, items: readonly SidebarMenuItem[]) => {
    expect(() => compileDrawerMenu(menuOf(items))).toThrow();
  });

  it("refuses an unknown section, and a titled section without a colour", () => {
    const unknown: SidebarMenuData = {
      ...menuOf([chainOf(1)]),
      sections: [{ title: "Misc", labelKey: "misc", color: "blue", items: [chainOf(1)] }],
    };
    const colourless: SidebarMenuData = {
      ...menuOf([chainOf(1)]),
      sections: [{ title: "Account", labelKey: "account", items: [chainOf(1)] }],
    };

    expect(() => compileDrawerMenu(unknown)).toThrow();
    expect(() => compileDrawerMenu(colourless)).toThrow(/needs a color/u);
  });
});

describe("enabledDrawerFeatureFlags", () => {
  it("lists the showcase only in a build that carries it, and analytics while its flag is on", () => {
    expect(enabledDrawerFeatureFlags({ showcase: true, mobileAnalytics: true })).toStrictEqual([
      "showcase",
      "mobile-analytics",
    ]);
    expect(enabledDrawerFeatureFlags({ showcase: false, mobileAnalytics: false })).toStrictEqual([]);
  });

  it("hides the Analytics link while the mobile-analytics flag is off", () => {
    const routesOf = (access: DrawerAccess): readonly string[] =>
      drawerGroupsFor(access).flatMap((group: DrawerGroup) =>
        destinationsOf(group.nodes).map((screen) => screen.route)
      );
    expect(routesOf(accessWith([]))).toContain("/analytics");
    expect(routesOf(accessWith([], []))).not.toContain("/analytics");
  });
});

describe("drawerHeadingOf", () => {
  it("names a screen by its heading, and a branch by its own title", () => {
    const [group] = drawerGroupsFor(accessWith([]), compileDrawerMenu(menuOf([chainOf(2)])));
    const branch = group?.nodes.at(0);
    const screen = destinationsOf(group?.nodes ?? []).at(0);

    expect(screen === undefined ? null : drawerHeadingOf(screen).title).toBe("Security");
    expect(branch === undefined ? null : drawerHeadingOf(branch)).toStrictEqual({ title: "Level 1", subtitle: "" });
  });
});

describe("isTabRoot", () => {
  it("is true on a tab's first screen, where the edge swipe opens the drawer", () => {
    expect(isTabRoot("/")).toBe(true);
    expect(isTabRoot("/settings")).toBe(true);
    expect(isTabRoot("/analytics")).toBe(true);
  });

  it("is false deeper in a tab, where the edge swipe means back", () => {
    expect(isTabRoot("/settings/security")).toBe(false);
    expect(isTabRoot("/auth/sign-in")).toBe(false);
  });
});

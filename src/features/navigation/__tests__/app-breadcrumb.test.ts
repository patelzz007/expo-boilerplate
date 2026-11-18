import { PERMISSION } from "@/shared";

import { ROUTES } from "../../../runtime/routes";
import { SHOWCASE_ROUTES } from "../../showcase/showcase-routes";
import { crumbHrefOf, crumbLabelOf, resolveAppTrail, type AppCrumb } from "../app-breadcrumb";
import { drawerGroupsFor, type DrawerAccess } from "../drawer-destinations";

const EVERYTHING: DrawerAccess = {
  capabilities: [
    PERMISSION.SESSION.LIST,
    PERMISSION.REPORT.READ,
    PERMISSION.REDEMPTION.CREATE,
    PERMISSION.DEVTOOLS.READ,
  ],
  enabledFeatureFlags: ["showcase", "mobile-analytics"],
};
/** No extra capability and no switch beyond the sample flags (analytics is on). */
const NOTHING_EXTRA: DrawerAccess = { capabilities: [], enabledFeatureFlags: ["mobile-analytics"] };

/** The trail as labels and links, for a session with `access`. */
function trailOf(
  pathname: string,
  access: DrawerAccess = EVERYTHING
): readonly (readonly [string, AppCrumb["href"]])[] {
  return resolveAppTrail(pathname, drawerGroupsFor(access)).map(
    (crumb: AppCrumb): readonly [string, AppCrumb["href"]] => [crumb.label, crumb.href]
  );
}

describe("resolveAppTrail", () => {
  it("is the tab alone on a tab's first screen, with no section crumb for the tabs block", () => {
    expect(trailOf("/")).toStrictEqual([["Home", null]]);
    expect(trailOf("/settings")).toStrictEqual([["Settings", null]]);
  });

  it("leads a drawer screen with the branches it sits in (no links), and its section when that holds more than one entry", () => {
    // Account holds one entry, which stands for it (the web's rule); Preferences holds several.
    expect(trailOf("/settings/security")).toStrictEqual([
      ["Sign-in & security", null],
      ["Security", null],
    ]);
    expect(trailOf("/settings/appearance").map(([label]) => label)).toStrictEqual([
      "Preferences",
      "Display",
      "Appearance",
    ]);
  });

  it("names a screen the drawer does not list by its own heading, linking the tab it sits under", () => {
    expect(trailOf("/settings/notifications")).toStrictEqual([
      ["Settings", ROUTES.settings],
      ["Notifications", null],
    ]);
  });

  it("walks the showcase down to a component's docs, linking the showcase and the component", () => {
    // Developer holds the showcase alone, so the showcase stands for it (the web's rule).
    expect(trailOf("/showcase")).toStrictEqual([["Showcase", null]]);
    expect(trailOf("/showcase/button-group/docs")).toStrictEqual([
      ["Showcase", ROUTES.showcase],
      ["Button group", SHOWCASE_ROUTES.component("button-group")],
      ["Docs & API", null],
    ]);
  });

  it("reads a screen the session's drawer hides from the tab it sits under instead", () => {
    expect(trailOf("/settings/devices")).toStrictEqual([
      ["Sign-in & security", null],
      ["Signed-in devices", null],
    ]);
    expect(trailOf("/settings/devices", NOTHING_EXTRA)).toStrictEqual([
      ["Settings", ROUTES.settings],
      ["Signed-in devices", null],
    ]);
  });

  it("falls back to Home, as a link, for a path the app does not have", () => {
    expect(trailOf("/nowhere")).toStrictEqual([["Home", ROUTES.home]]);
  });
});

describe("crumbLabelOf and crumbHrefOf", () => {
  it("names showcase pages and app screens, and nothing else", () => {
    expect(crumbLabelOf("/showcase/date-picker")).toBe("Date picker");
    expect(crumbLabelOf("/showcase/date-picker/docs")).toBe("Docs & API");
    expect(crumbLabelOf("/settings/devices")).toBe("Signed-in devices");
    expect(crumbLabelOf("/nowhere")).toBeNull();
  });

  it("links to app routes and component screens only", () => {
    expect(crumbHrefOf("/settings")).toBe(ROUTES.settings);
    expect(crumbHrefOf("/showcase/button")).toStrictEqual(SHOWCASE_ROUTES.component("button"));
    expect(crumbHrefOf("/showcase/button/docs")).toBeNull();
    expect(crumbHrefOf("/nowhere")).toBeNull();
  });
});

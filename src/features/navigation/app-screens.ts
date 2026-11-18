// What the app header calls each signed-in screen — one entry per route of the (app) group, in the
// screens' own words: the title, and the one line under it saying what the page is for. The header
// resolves both from the path the moment it changes, so the new title moves in step with the page
// instead of a frame after it.

import { NOTIFICATION_SETTINGS_TITLE, NOTIFICATIONS_TITLE } from "../../contexts/notifications";
import { ROUTES, TEAM_MEMBER_PATH, type AppRoute } from "../../runtime/routes";
import { PDF_VIEWER_TITLE } from "../pdf-viewer/labels";
import { QR_SCANNER_TITLE } from "../qr-scanner/labels";
import { SAMPLE_USER_DETAILS_SUBTITLE, SAMPLE_USER_DETAILS_TITLE } from "../sample-users/labels";
import { APP_TABS, type AppTab } from "./app-tabs";
import { SCREEN_TITLES } from "./screen-titles";

export interface ScreenHeading {
  readonly title: string;
  readonly subtitle: string;
}

/** Each tab's subtitle; the tab's title comes from APP_TABS. */
const TAB_SUBTITLES: Readonly<Record<AppTab["name"], string>> = {
  "(home)": "Your account at a glance",
  analytics: "Your activity over time",
  search: "Find anything in the app",
  profile: "Your personal details",
  settings: "Manage your preferences and account",
};

const SUB_SCREEN_HEADINGS: readonly (readonly [AppRoute, ScreenHeading])[] = [
  [ROUTES.security, { title: SCREEN_TITLES.security, subtitle: "Your password and sign-in" }],
  [ROUTES.devices, { title: SCREEN_TITLES.devices, subtitle: "Where your account is signed in" }],
  [ROUTES.appearance, { title: SCREEN_TITLES.appearance, subtitle: "Choose how the app looks" }],
  [ROUTES.appLock, { title: SCREEN_TITLES.appLock, subtitle: "Lock the app when you leave it" }],
  [ROUTES.pdfViewer, { title: PDF_VIEWER_TITLE, subtitle: "Open and read PDF documents" }],
  [ROUTES.qrScanner, { title: QR_SCANNER_TITLE, subtitle: "Scan a code with your camera" }],
  [ROUTES.notifications, { title: NOTIFICATIONS_TITLE, subtitle: "Everything we've told you" }],
  [ROUTES.notificationSettings, { title: NOTIFICATION_SETTINGS_TITLE, subtitle: "What reaches you, and where" }],
  [ROUTES.showcase, { title: SCREEN_TITLES.showcase, subtitle: "Every kit component, live, with its code" }],
];

const HEADINGS: ReadonlyMap<string, ScreenHeading> = new Map<string, ScreenHeading>([
  ...APP_TABS.map((tab: AppTab): [string, ScreenHeading] => [
    tab.route,
    { title: tab.title, subtitle: TAB_SUBTITLES[tab.name] },
  ]),
  ...SUB_SCREEN_HEADINGS,
]);

interface DynamicHeading {
  readonly path: RegExp;
  readonly heading: ScreenHeading;
}

/** Screens whose path carries an id ("/team/3"): matched by pattern, after the fixed paths. */
const DYNAMIC_HEADINGS: readonly DynamicHeading[] = [
  { path: TEAM_MEMBER_PATH, heading: { title: SAMPLE_USER_DETAILS_TITLE, subtitle: SAMPLE_USER_DETAILS_SUBTITLE } },
];

const NO_HEADING: ScreenHeading = { title: "", subtitle: "" };

/** A showcase component's screen (`/showcase/button-group`) or its docs (`…/docs`). */
const SHOWCASE_COMPONENT_PATH = /^\/showcase\/(?<slug>[a-z0-9-]+)(?<docs>\/docs)?$/u;

/** `button-group` → "Button group": a component's name from its slug, without loading the showcase (it is not in every build). */
export function componentNameOfSlug(slug: string): string {
  const words = slug.split("-").join(" ");
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}

/** A showcase component's page: which component, and whether it is its docs. */
export interface ShowcasePage {
  readonly slug: string;
  readonly docs: boolean;
}

/** The second line under a component's docs page: its name, then this. */
export const SHOWCASE_DOCS_LABEL = "Docs & API";

/** The showcase component page at `pathname` (`/showcase/button`, `/showcase/button/docs`), or `null`. */
export function showcasePageOf(pathname: string): ShowcasePage | null {
  const match = SHOWCASE_COMPONENT_PATH.exec(pathname)?.groups;
  return match?.slug === undefined ? null : { slug: match.slug, docs: match.docs !== undefined };
}

/** A showcase component's heading: the showcase's title, and which component (and whether its docs) under it. */
function showcaseComponentHeading(pathname: string): ScreenHeading | null {
  const page = showcasePageOf(pathname);
  if (page === null) {
    return null;
  }
  const name = componentNameOfSlug(page.slug);
  return { title: SCREEN_TITLES.showcase, subtitle: page.docs ? `${name} · ${SHOWCASE_DOCS_LABEL}` : name };
}

/** The heading of the screen at `pathname`; empty for a path the app does not have. */
export function screenHeadingOf(pathname: string): ScreenHeading {
  const heading = HEADINGS.get(pathname);
  if (heading !== undefined) {
    return heading;
  }
  const dynamic = DYNAMIC_HEADINGS.find(({ path }): boolean => path.test(pathname));
  return dynamic?.heading ?? showcaseComponentHeading(pathname) ?? NO_HEADING;
}

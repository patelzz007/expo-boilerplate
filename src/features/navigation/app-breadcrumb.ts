// The breadcrumb trail of the screen on show: where it sits in the app, the way the web admin's top bar
// shows it. The trail is read from the drawer menu this session sees (as the web reads its sidebar) by the
// resolver every app shares (@/shared `resolveMenuTrail`): the deepest drawer entry that is the screen or
// one of its ancestors anchors it, the drawer section it sits in leads it (not the untitled tabs at the
// top), a branch names where it sits without a link, and the screens below an entry follow. Labels are the
// screens' own headings, so a crumb reads like its drawer row. A crumb links only to a screen this session
// can open (the menu is already filtered by its capabilities and flags, as the web's `withAccessibleLinks`
// does); the last crumb is the screen on show. The starter kit's app resolves its trail the same way, in
// the language on screen (this app speaks English only).

import {
  GROUPING_NODE_URL,
  resolveMenuTrail,
  type MenuTrailCrumb,
  type SidebarMenuTrailData,
  type SidebarMenuTrailNode,
  type SidebarMenuTrailSection,
  type SidebarTrailPage,
} from "@/shared";
import type { Href } from "expo-router";
import FileIcon from "lucide-react-native/icons/file";
import HouseIcon from "lucide-react-native/icons/house";
import { z } from "zod";

import type { LucideIcon } from "@/ui/components/icon";
import { ROUTES } from "../../runtime/routes";
import { SHOWCASE_ROUTES } from "../showcase/showcase-routes";
import { componentNameOfSlug, screenHeadingOf, SHOWCASE_DOCS_LABEL, showcasePageOf } from "./app-screens";
import { drawerHeadingOf, type DrawerGroup, type DrawerNode } from "./drawer-destinations";

/** The untitled block of tabs at the top of the drawer: its items get no section crumb (the web's "Main"). */
const TABS_SECTION_KEY = "tabs";

const AppRouteSchema = z.enum(Object.values(ROUTES));

/** One crumb: its label and glyph, and where it goes (`null` on the screen on show and on a drawer branch). */
export interface AppCrumb {
  readonly key: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly href: Href | null;
}

/** The drawer's groups as the shared resolver reads a menu, with each entry's glyph by its id. */
interface TrailMenu {
  readonly menu: SidebarMenuTrailData;
  readonly icons: ReadonlyMap<string, LucideIcon>;
}

function trailNodeOf(node: DrawerNode, icons: Map<string, LucideIcon>): SidebarMenuTrailNode {
  icons.set(node.id, node.icon);
  const base = { title: drawerHeadingOf(node).title, icon: node.id };
  return node.kind === "screen"
    ? { ...base, url: node.route }
    : {
        ...base,
        url: GROUPING_NODE_URL,
        children: node.children.map((child: DrawerNode): SidebarMenuTrailNode => trailNodeOf(child, icons)),
      };
}

/** The session's drawer as a menu the trail resolver walks. */
export function trailMenuOf(groups: readonly DrawerGroup[]): TrailMenu {
  const icons = new Map<string, LucideIcon>();
  const sections = groups.map((group: DrawerGroup): SidebarMenuTrailSection => ({
    title: group.heading === null ? "" : group.heading.title,
    key: group.heading === null ? TABS_SECTION_KEY : group.key,
    items: group.nodes.map((node: DrawerNode): SidebarMenuTrailNode => trailNodeOf(node, icons)),
  }));
  return { menu: { sections, bottomItems: [] }, icons };
}

/** The short name of the screen at `pathname` for its crumb, or `null` where the app has no screen. */
export function crumbLabelOf(pathname: string): string | null {
  const showcase = showcasePageOf(pathname);
  if (showcase !== null) {
    return showcase.docs ? SHOWCASE_DOCS_LABEL : componentNameOfSlug(showcase.slug);
  }
  const { title } = screenHeadingOf(pathname);
  return title === "" ? null : title;
}

/** Where a crumb's link goes: one of the app's routes, or a showcase component's screen; `null` for any other path. */
export function crumbHrefOf(path: string): Href | null {
  const route = AppRouteSchema.safeParse(path);
  if (route.success) {
    return route.data;
  }
  const showcase = showcasePageOf(path);
  return showcase === null || showcase.docs ? null : SHOWCASE_ROUTES.component(showcase.slug);
}

/** The trail of the screen at `pathname`, from the drawer this session sees. */
export function resolveAppTrail(pathname: string, groups: readonly DrawerGroup[]): readonly AppCrumb[] {
  const { menu, icons } = trailMenuOf(groups);
  const home = screenHeadingOf(ROUTES.home).title;
  const resolvePage = (path: string): SidebarTrailPage | null => {
    const label = crumbLabelOf(path);
    return label === null ? null : { label };
  };
  const trail = resolveMenuTrail<LucideIcon>({
    menu,
    pathname,
    resolveIcon: (id: string | undefined): LucideIcon => (id === undefined ? FileIcon : (icons.get(id) ?? FileIcon)),
    rootCurrentLabel: home,
    rootIcon: HouseIcon,
    pageIcon: FileIcon,
    unknownFallbackLabel: home,
    catchAllSectionKey: TABS_SECTION_KEY,
    resolvePage,
  });
  return trail.map((crumb: MenuTrailCrumb<LucideIcon>, position: number): AppCrumb => ({
    key: `${String(position)}:${crumb.label}`,
    label: crumb.label,
    icon: crumb.icon,
    href: crumb.href === undefined ? null : crumbHrefOf(crumb.href),
  }));
}

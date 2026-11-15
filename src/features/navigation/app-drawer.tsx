// The app drawer (ADR 038): the (app) group's menu. Connects the presentational
// Drawer and drawer menu to the app — who is signed in, which screen is on
// show, the current appearance and app lock settings, where each destination
// goes, and signing out. Its entries come from mobile-drawer-items.json, filtered by the
// session's capabilities (drawer-destinations.ts); a branch folds open in place, nested up to
// six levels, and starts open when it holds the screen on show.
// Opened from the menu button in the corner of each tab's first screen, or by
// a swipe from the left edge there.

import { usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import LogOutIcon from "lucide-react-native/icons/log-out";
import * as React from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Drawer } from "../../components/drawer";
import {
  DrawerDivider,
  DrawerProfile,
  DrawerRow,
  DrawerSection,
  DrawerSelectionContext,
  DrawerSubmenu,
  DrawerWash,
} from "../../components/drawer-menu";
import { AlertDialog } from "@/ui/components/alert-dialog";
import { ROUTES, type AppRoute } from "../../runtime/routes";
import { useAppDrawerCommands, useAppDrawerOpen } from "../app-drawer/facade";
import { useBuildInfo } from "../build-info/use-build-info";
import { useAppLockEnabled, useDrawerStyle, useThemePreference } from "../preferences/facade";
import { useSessionCommands, useSessionUser } from "../session/facade";
import { THEME_LABELS } from "../preferences/labels";
import { useOpenDestination } from "./use-open-destination";
import {
  drawerHeadingOf,
  holdsScreen,
  isTabRoot,
  type DrawerBranch,
  type DrawerGroup,
  type DrawerNode,
  type DrawerScreen,
} from "./drawer-destinations";
import { DRAWER_LAYOUTS } from "./drawer-layouts";
import { useDrawerGroups } from "./use-drawer-groups";

export interface AppDrawerProps {
  /** The tabs. */
  readonly children: React.ReactNode;
}

export function AppDrawer({ children }: AppDrawerProps): React.JSX.Element {
  const isOpen = useAppDrawerOpen();
  const drawer = useAppDrawerCommands();
  const pathname = usePathname();
  return (
    <Drawer
      open={isOpen}
      onOpen={drawer.opened}
      onClose={drawer.closed}
      swipeEnabled={isTabRoot(pathname)}
      accessibilityLabel="Menu"
      closeLabel="Close menu"
      panel={<AppDrawerPanel />}
      testID="app-drawer">
      {children}
    </Drawer>
  );
}

function AppDrawerPanel(): React.JSX.Element {
  const pathname = usePathname();
  const drawer = useAppDrawerCommands();
  const buildInfo = useBuildInfo();
  const theme = useThemePreference();
  const appLockEnabled = useAppLockEnabled();
  const user = useSessionUser();
  const session = useSessionCommands();
  const [isConfirmingSignOut, setConfirmingSignOut] = React.useState(false);
  const askSignOut = React.useCallback((): void => {
    setConfirmingSignOut(true);
  }, []);
  const cancelSignOut = React.useCallback((): void => {
    setConfirmingSignOut(false);
  }, []);
  const confirmSignOut = React.useCallback((): void => {
    setConfirmingSignOut(false);
    drawer.closed();
    // The root guard then shows sign-in.
    session.signOut("signedOut");
  }, [drawer, session]);

  /** Closes the drawer and goes there: a tab is switched to, any other screen pushed onto its tab's stack. */
  const openDestination = useOpenDestination();
  const goTo = React.useCallback(
    (route: AppRoute, isTab: boolean): void => {
      drawer.closed();
      openDestination(route, isTab);
    },
    [drawer, openDestination]
  );
  const open = React.useCallback(
    (screen: DrawerScreen): void => {
      goTo(screen.route, screen.isTab);
    },
    [goTo]
  );
  // A branch the person folded or unfolded; any other starts open only when it holds the screen on show.
  const [foldedOpen, setFoldedOpen] = React.useState<ReadonlyMap<string, boolean>>(new Map());
  const isOpen = React.useCallback(
    (branch: DrawerBranch): boolean => foldedOpen.get(branch.id) ?? holdsScreen(branch, pathname),
    [foldedOpen, pathname]
  );
  const toggle = React.useCallback(
    (branch: DrawerBranch): void => {
      setFoldedOpen((current: ReadonlyMap<string, boolean>): ReadonlyMap<string, boolean> =>
        new Map(current).set(branch.id, !(current.get(branch.id) ?? holdsScreen(branch, pathname)))
      );
    },
    [pathname]
  );
  const openProfile = React.useCallback((): void => {
    goTo(ROUTES.profile, true);
  }, [goTo]);

  /** The current setting a row shows on its right. */
  const valueOf = React.useCallback(
    (route: AppRoute): string | undefined => {
      if (route === ROUTES.appearance) {
        return THEME_LABELS[theme];
      }
      if (route === ROUTES.appLock) {
        return appLockEnabled ? "On" : "Off";
      }
      return undefined;
    },
    [appLockEnabled, theme]
  );
  const groups = useDrawerGroups();
  const layout = DRAWER_LAYOUTS[useDrawerStyle()];
  const onInk = layout.surface === "ink";
  const insets = useSafeAreaInsets();
  const statusBarSpace = React.useMemo((): { readonly height: number } => ({ height: insets.top }), [insets.top]);
  const menuSpace = React.useMemo(
    (): { readonly paddingBottom: number } => ({ paddingBottom: insets.bottom }),
    [insets.bottom]
  );
  let panelClass = "bg-card light:bg-background";
  if (onInk) {
    panelClass = "bg-auth-panel";
  } else if (layout.sheet) {
    panelClass = "bg-background";
  }

  return (
    <View className={`flex-1 ${panelClass}`}>
      {onInk ? <StatusBar style="light" /> : null}
      <View className={onInk ? "bg-auth-panel" : "bg-muted"} style={statusBarSpace} />
      <ScrollView contentContainerClassName="grow">
        {onInk ? <InkOutlines /> : <DrawerWash />}
        {user === null ? null : (
          <DrawerProfile
            name={user.fullName}
            email={user.email}
            imageUrl={null}
            actionLabel="Edit profile"
            onPress={openProfile}
            layout={layout.profile}
            action={layout.action}
            onInk={onInk}
            testID="app-drawer-account"
          />
        )}
        <View
          className={layout.sheet ? "grow rounded-t-3xl bg-card pt-3 light:bg-background" : "grow"}
          style={menuSpace}
          testID="app-drawer-menu">
          <DrawerSelectionContext.Provider value={layout.selected}>
            {groups.map((group: DrawerGroup, index: number): React.JSX.Element => (
              <React.Fragment key={group.key}>
                {index === 0 ? null : <DrawerDivider />}
                <DrawerSection {...(group.heading === null ? {} : { title: group.heading.title })}>
                  <DrawerNodeRows
                    nodes={group.nodes}
                    pathname={pathname}
                    valueOf={valueOf}
                    isOpen={isOpen}
                    onToggle={toggle}
                    onOpen={open}
                  />
                </DrawerSection>
              </React.Fragment>
            ))}
          </DrawerSelectionContext.Provider>
          <DrawerDivider />
          <DrawerSection>
            <DrawerRow
              icon={LogOutIcon}
              label="Sign out"
              tone="destructive"
              onPress={askSignOut}
              testID="app-drawer-sign-out"
            />
          </DrawerSection>
          <View className="gap-0.5 px-6 pt-4 pb-6" testID="app-drawer-build">
            <Text className="font-sans text-caption text-muted-foreground">{buildInfo.summary}</Text>
            {buildInfo.moment === null ? null : (
              <Text className="font-sans text-caption text-muted-foreground">{buildInfo.moment.line}</Text>
            )}
          </View>
        </View>
      </ScrollView>
      <AlertDialog
        visible={isConfirmingSignOut}
        title="Sign out?"
        description="You'll need your password to sign in again on this device."
        confirmLabel="Sign out"
        cancelLabel="Cancel"
        onConfirm={confirmSignOut}
        onCancel={cancelSignOut}
        destructive
      />
    </View>
  );
}

/** The sign-in panel's quiet outlines, on the ink looks. Decorative. */
function InkOutlines(): React.JSX.Element {
  return (
    <View
      pointerEvents="none"
      className="absolute inset-x-0 top-0"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <View className="absolute top-2 -right-8 size-28 rotate-45 rounded-3xl border border-auth-panel-foreground/10" />
      <View className="absolute top-24 right-16 size-8 rotate-12 rounded-lg border border-auth-panel-foreground/10" />
    </View>
  );
}

interface DrawerNodeRowsProps {
  readonly nodes: readonly DrawerNode[];
  readonly pathname: string;
  /** The current setting a screen's row shows on its right. */
  readonly valueOf: (route: AppRoute) => string | undefined;
  readonly isOpen: (branch: DrawerBranch) => boolean;
  readonly onToggle: (branch: DrawerBranch) => void;
  readonly onOpen: (screen: DrawerScreen) => void;
}

/** The rows of `nodes`: a screen's row opens it; a branch's row folds its rows open or shut, in a submenu one step in. */
function DrawerNodeRows({
  nodes,
  pathname,
  valueOf,
  isOpen,
  onToggle,
  onOpen,
}: DrawerNodeRowsProps): React.JSX.Element {
  return (
    <>
      {nodes.map((node: DrawerNode): React.JSX.Element =>
        node.kind === "screen" ? (
          <ScreenRow
            key={node.id}
            screen={node}
            label={drawerHeadingOf(node).title}
            value={valueOf(node.route)}
            selected={node.route === pathname}
            onOpen={onOpen}
          />
        ) : (
          <React.Fragment key={node.id}>
            <BranchRow branch={node} label={drawerHeadingOf(node).title} open={isOpen(node)} onToggle={onToggle} />
            {isOpen(node) ? (
              <DrawerSubmenu testID={`app-drawer-${node.labelKey}-rows`}>
                <DrawerNodeRows
                  nodes={node.children}
                  pathname={pathname}
                  valueOf={valueOf}
                  isOpen={isOpen}
                  onToggle={onToggle}
                  onOpen={onOpen}
                />
              </DrawerSubmenu>
            ) : null}
          </React.Fragment>
        )
      )}
    </>
  );
}

interface ScreenRowProps {
  readonly screen: DrawerScreen;
  readonly label: string;
  readonly value: string | undefined;
  readonly selected: boolean;
  readonly onOpen: (screen: DrawerScreen) => void;
}

function ScreenRow({ screen, label, value, selected, onOpen }: ScreenRowProps): React.JSX.Element {
  const press = React.useCallback((): void => {
    onOpen(screen);
  }, [onOpen, screen]);
  return (
    <DrawerRow
      icon={screen.icon}
      label={label}
      selected={selected}
      onPress={press}
      testID={`app-drawer-${screen.labelKey}`}
      {...(value === undefined ? {} : { value })}
    />
  );
}

interface BranchRowProps {
  readonly branch: DrawerBranch;
  readonly label: string;
  readonly open: boolean;
  readonly onToggle: (branch: DrawerBranch) => void;
}

function BranchRow({ branch, label, open, onToggle }: BranchRowProps): React.JSX.Element {
  const press = React.useCallback((): void => {
    onToggle(branch);
  }, [branch, onToggle]);
  return (
    <DrawerRow
      icon={branch.icon}
      label={label}
      expanded={open}
      onPress={press}
      testID={`app-drawer-${branch.labelKey}`}
    />
  );
}

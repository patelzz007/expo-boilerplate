// ============================================
// Settings (§10.9) — appearance, security, devices, app lock, the showcase, about, sign out. Rows a demo
// role may not see are hidden here as in the drawer (the same `PERMISSION.*`, drawer-destinations.ts).
// ============================================

import BlocksIcon from "lucide-react-native/icons/blocks";
import FileTextIcon from "lucide-react-native/icons/file-text";
import LockKeyholeIcon from "lucide-react-native/icons/lock-keyhole";
import PaletteIcon from "lucide-react-native/icons/palette";
import ScanQrCodeIcon from "lucide-react-native/icons/scan-qr-code";
import ShieldCheckIcon from "lucide-react-native/icons/shield-check";
import SmartphoneIcon from "lucide-react-native/icons/smartphone";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { Button } from "@/ui/components/button";
import { DetailList, type DetailItem } from "@/ui/components/detail-list";
import { ListGroup } from "@/ui/components/list-group";
import { ListRow } from "@/ui/components/list-row";
import { Screen } from "../../../components/screen";
import { SignOutDialog, useSignOut, useSignOutConfirmation } from "../../../contexts/identity";
import { PDF_VIEWER_TITLE } from "../../../features/pdf-viewer/labels";
import { QR_SCANNER_TITLE } from "../../../features/qr-scanner/labels";
import { useAppLockEnabled, usePreferencesCommands, useThemePreference } from "../../../features/preferences/facade";
import { THEME_LABELS } from "../../../features/preferences/labels";
import { canReplayOnboarding } from "../../../lib/env";
import { SCREEN_TITLES } from "../../../features/navigation/screen-titles";
import { ROUTES } from "../../../runtime/routes";
import { PERMISSION } from "@/shared";
import { useAuthorization } from "../../../features/authorization/facade";
import { BUILD_INFO_LABELS } from "../../../features/build-info/labels";
import { useBuildInfo } from "../../../features/build-info/use-build-info";
import { useMobileEnv } from "../../../runtime/runtime-context";

/** The app's own version (app.json), shown under About. */
const APP_VERSION = Constants.expoConfig?.version ?? "—";

export default function SettingsScreen(): React.JSX.Element {
  const router = useRouter();
  const env = useMobileEnv();
  const theme = useThemePreference();
  const appLockEnabled = useAppLockEnabled();
  const signOut = useSignOutConfirmation();
  const preferences = usePreferencesCommands();
  const { signOut: signOutNow } = useSignOut();

  const openAppearance = React.useCallback((): void => {
    router.push(ROUTES.appearance);
  }, [router]);
  const openSecurity = React.useCallback((): void => {
    router.push(ROUTES.security);
  }, [router]);
  const openDevices = React.useCallback((): void => {
    router.push(ROUTES.devices);
  }, [router]);
  const openAppLock = React.useCallback((): void => {
    router.push(ROUTES.appLock);
  }, [router]);
  const openPdfViewer = React.useCallback((): void => {
    router.push(ROUTES.pdfViewer);
  }, [router]);
  const openQrScanner = React.useCallback((): void => {
    router.push(ROUTES.qrScanner);
  }, [router]);
  const openShowcase = React.useCallback((): void => {
    router.push(ROUTES.showcase);
  }, [router]);

  /** Development and test builds only (`canReplayOnboarding`): onboarding's "seen" flag lives in the Keychain, which outlives reinstalls (ADR 041). */
  const replayOnboarding = React.useCallback((): void => {
    preferences.reset();
    signOutNow().catch((error: unknown): void => {
      console.error("Signing out failed", error);
    });
  }, [preferences, signOutNow]);

  const buildInfo = useBuildInfo();
  const about: readonly DetailItem[] = [
    { label: BUILD_INFO_LABELS.buildType, value: buildInfo.kindLabel },
    { label: "Version", value: APP_VERSION },
    ...(buildInfo.moment === null ? [] : [{ label: buildInfo.moment.word, value: buildInfo.moment.when }]),
  ];

  const auth = useAuthorization();
  const canSeeDevices = auth.can(PERMISSION.SESSION.LIST);
  const canReadPdfs = auth.can(PERMISSION.REPORT.READ);
  const canScanCodes = auth.can(PERMISSION.REDEMPTION.CREATE);
  const canOpenShowcase = env.showcase && auth.can(PERMISSION.DEVTOOLS.READ);

  return (
    <Screen>
      {/* Grouped as the drawer groups them (drawer-destinations.ts), with the drawer's glyphs, so the two never disagree. */}
      <ListGroup title="Preferences">
        <ListRow icon={PaletteIcon} label="Appearance" value={THEME_LABELS[theme]} onPress={openAppearance} />
        <ListRow icon={LockKeyholeIcon} label="App lock" value={appLockEnabled ? "On" : "Off"} onPress={openAppLock} />
      </ListGroup>
      <ListGroup title="Account">
        <ListRow
          icon={ShieldCheckIcon}
          label="Security"
          description="Password and signed-in devices"
          onPress={openSecurity}
        />
        {canSeeDevices ? <ListRow icon={SmartphoneIcon} label="Signed-in devices" onPress={openDevices} /> : null}
      </ListGroup>
      {canReadPdfs || canScanCodes ? (
        <ListGroup title="Documents">
          {canReadPdfs ? (
            <ListRow
              icon={FileTextIcon}
              label={PDF_VIEWER_TITLE}
              description="Read a PDF from your phone"
              onPress={openPdfViewer}
            />
          ) : null}
          {canScanCodes ? (
            <ListRow
              icon={ScanQrCodeIcon}
              label={QR_SCANNER_TITLE}
              description="Scan a QR code with your camera"
              onPress={openQrScanner}
            />
          ) : null}
        </ListGroup>
      ) : null}
      {/* The component showcase is a developer tool, in a build that carries it (lib/env.ts). */}
      {canOpenShowcase ? (
        <ListGroup title="Developer">
          <ListRow
            icon={BlocksIcon}
            label={SCREEN_TITLES.showcase}
            description="Every kit component, live, with its code"
            onPress={openShowcase}
          />
        </ListGroup>
      ) : null}
      <ListGroup title="About">
        <View className="py-3">
          <DetailList items={about} />
        </View>
      </ListGroup>
      <View className="gap-3">
        {canReplayOnboarding(env) ? (
          <Button
            label="Sign out and replay onboarding"
            variant="outline"
            onPress={replayOnboarding}
            accessibilityHint="Development and test builds only: shows the first-launch walkthrough again"
          />
        ) : null}
        <Button label="Sign out" onPress={signOut.ask} />
      </View>
      <SignOutDialog confirmation={signOut} />
    </Screen>
  );
}

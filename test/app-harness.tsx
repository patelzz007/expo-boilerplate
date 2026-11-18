// The providers a screen-level component needs under test: safe-area insets (fixed metrics, as on a
// phone with no notch), and the toast store with its host, as the shell gives every signed-in screen —
// so a test reads a toast's words on the screen. A slimmed copy of the reference's harness; `createTestRuntime` builds
// the app runtime (environment, stores) a screen reads through the runtime context, and `renderInApp` renders
// route screens inside the shell's providers.

import { QueryClientProvider } from "@tanstack/react-query";
import { Slot, Stack } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import * as React from "react";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { FeatureFlagsProvider } from "../src/contexts/feature-flags";
import type { BuildIdentity } from "../src/lib/build-identity";
import type { RawMobileEnv } from "../src/lib/env";
import type { ThemePreference } from "../src/lib/secure-store";
import type { PreferencesState } from "../src/features/preferences/state";
import { createAppRuntime, type AppRuntimeInputs, type ReadyAppRuntime } from "../src/runtime/app-runtime";
import { withRootGate, type GatedRootRoute } from "../src/runtime/root-navigator";
import { ReadyRuntimeProvider } from "../src/runtime/runtime-context";
import { PreferencesStoreProvider } from "../src/features/preferences/facade";
import { SessionStoreProvider } from "../src/features/session/facade";

import { ToastStoreProvider } from "../src/features/toast/facade";
import { createToastStore } from "../src/features/toast/store";
import { ToastHost } from "../src/features/toast/toast-host";
import { trackQueryClient } from "./query-clients";

/** The environment the tests run with: development, no API, JSONPlaceholder for the Team list (src/lib/env.ts). */
export const TEST_RAW_ENV: RawMobileEnv = {
  isDevelopment: true,
  apiUrl: undefined,
  apiPort: undefined,
  iosStoreUrl: undefined,
  androidStoreUrl: undefined,
  showDemoAccount: undefined,
  allowLanHttpApi: undefined,
  jsonPlaceholderUrl: undefined,
  showcase: undefined,
};

/** A development build with no update running and no install time: the build line shows its type and version only. */
export const TEST_BUILD_IDENTITY: BuildIdentity = {
  kind: "development",
  runningUpdateCreatedAt: null,
  isEmbeddedLaunch: true,
  readInstalledAt: (): Promise<Date | null> => Promise.resolve(null),
};

export interface TestRuntimeOverrides {
  readonly rawEnv?: RawMobileEnv;
  readonly build?: BuildIdentity;
  readonly applyTheme?: (theme: ThemePreference) => void;
  readonly savePreferences?: (preferences: PreferencesState) => Promise<void>;
}

export function testRuntimeInputs(overrides: TestRuntimeOverrides = {}): AppRuntimeInputs {
  return {
    rawEnv: overrides.rawEnv ?? TEST_RAW_ENV,
    appName: "hello-world",
    appVersion: "1.0.0",
    buildNumber: null,
    build: overrides.build ?? TEST_BUILD_IDENTITY,
    applyTheme: overrides.applyTheme ?? jest.fn(),
    savePreferences: overrides.savePreferences ?? jest.fn((): Promise<void> => Promise.resolve()),
    reportWarning: jest.fn(),
  };
}

/** A test asked for a ready runtime, but its environment is a configuration error. */
export class UnexpectedConfigErrorRuntime extends Error {}

/** A ready app runtime for a test (its query client is disposed after the test). */
export function createTestRuntime(overrides: TestRuntimeOverrides = {}): ReadyAppRuntime {
  const runtime = createAppRuntime(testRuntimeInputs(overrides));
  if (runtime.kind !== "ready") {
    throw new UnexpectedConfigErrorRuntime(runtime.issue.message);
  }
  trackQueryClient(runtime.queryClient);
  return runtime;
}

/** Insets and a frame for the safe-area provider: Jest has no device to measure. */
const TEST_SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
/** The toast's top under test: there is no header to sit below. */
const TOAST_TOP = 0;
/** The toast's bottom under test: there is no home indicator to float above. */
const TOAST_BOTTOM = 0;

export interface AppProvidersProps {
  readonly children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): React.JSX.Element {
  const [toastStore] = React.useState(createToastStore);
  return (
    <SafeAreaProvider initialMetrics={TEST_SAFE_AREA_METRICS}>
      {/* The sample flags, as the app shell mounts them. */}
      <FeatureFlagsProvider>
        <ToastStoreProvider store={toastStore}>
          {children}
          <ToastHost top={TOAST_TOP} bottom={TOAST_BOTTOM} />
        </ToastStoreProvider>
      </FeatureFlagsProvider>
    </SafeAreaProvider>
  );
}

/** A group layout that just renders its child route (`auth/(forms)/_layout`, `(app)/_layout` in tests). */
export function SlotLayout(): React.JSX.Element {
  return <Slot />;
}

/** A placeholder route that only shows its name — for the screens a test navigates to. */
export function markerScreen(name: string): () => React.JSX.Element {
  return function MarkerScreen(): React.JSX.Element {
    return <Text>{name}</Text>;
  };
}

/** A root route file's stand-in: a placeholder gated like the real file (runtime/root-navigator, `withRootGate`). */
export function gatedMarkerScreen(owners: readonly GatedRootRoute[], name: string): () => React.JSX.Element {
  return withRootGate(owners, markerScreen(name));
}

/** A root group layout's stand-in: renders its child route, gated like the real layout. */
export function gatedSlotLayout(owners: readonly GatedRootRoute[]): () => React.JSX.Element {
  return withRootGate(owners, SlotLayout);
}

/** Where the test router is (read after the render settled). */
export interface RenderedApp {
  readonly pathname: () => string;
}

const SCREEN_OPTIONS = { headerShown: false };

/**
 * Renders `screens` (Expo Router file names → components) inside the app shell's providers (the
 * runtime, query client, session and preferences stores, and the toast host), starting at `initialUrl`.
 */
export async function renderInApp(
  runtime: ReadyAppRuntime,
  screens: Readonly<Record<string, () => React.JSX.Element>>,
  initialUrl: string
): Promise<RenderedApp> {
  function TestRootLayout(): React.JSX.Element {
    return (
      <ReadyRuntimeProvider runtime={runtime}>
        <QueryClientProvider client={runtime.queryClient}>
          <SessionStoreProvider store={runtime.sessionStore}>
            <PreferencesStoreProvider store={runtime.preferencesStore}>
              <AppProviders>
                <Stack screenOptions={SCREEN_OPTIONS} />
              </AppProviders>
            </PreferencesStoreProvider>
          </SessionStoreProvider>
        </QueryClientProvider>
      </ReadyRuntimeProvider>
    );
  }
  const view = await renderRouter({ _layout: TestRootLayout, ...screens }, { initialUrl });
  return { pathname: (): string => view.getPathname() };
}

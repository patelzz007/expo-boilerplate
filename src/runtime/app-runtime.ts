// ============================================
// app-runtime.ts - everything the app builds once per start (§9.4)
// ============================================
// In order: the environment check (an invalid one stops here: the config error screen), the app's
// name and version, the query client, and the session and preferences stores. Nothing here runs at
// module scope; the root layout calls `createAppRuntime` once.

import type { QueryClient } from "@tanstack/react-query";

import type { BuildIdentity } from "../lib/build-identity";
import { resolveMobileEnv, type MobileEnv, type RawMobileEnv } from "../lib/env";
import { clearQueryClient, createMobileQueryClient } from "../lib/query-client";
import type { ThemePreference } from "../lib/secure-store";
import { forgetEnrollment } from "../features/app-lock/app-lock-enrollment";
import { preferencesActions } from "../features/preferences/actions";
import type { PreferencesState } from "../features/preferences/state";
import { createPreferencesStore, type PreferencesStore } from "../features/preferences/store";
import { createSessionStore, type SessionStore } from "../features/session/store";

/** Why the app cannot start: what is wrong and an example of a right value — never the configured value. */
export interface ConfigIssue {
  readonly subject: string;
  readonly message: string;
  readonly example: string;
}

export interface ReadyAppRuntime {
  readonly kind: "ready";
  readonly env: MobileEnv;
  readonly appName: string;
  readonly appVersion: string;
  /** The native build number, or `null` when the build reports none (Expo Go). */
  readonly buildNumber: string | null;
  /** Which build this is and when its code was made (the drawer, the sign-in panel, Settings → About). */
  readonly build: BuildIdentity;
  readonly queryClient: QueryClient;
  readonly sessionStore: SessionStore;
  readonly preferencesStore: PreferencesStore;
  /** Turns the app lock off and forgets its fingerprint (biometrics changed, §11.2); the caller signs out. */
  readonly resetAppLock: () => Promise<void>;
}

export type AppRuntime = { readonly kind: "configError"; readonly issue: ConfigIssue } | ReadyAppRuntime;

/** What the runtime reads from the device and the build (injected, so tests pass their own). */
export interface AppRuntimeInputs {
  readonly rawEnv: RawMobileEnv;
  readonly appName: string;
  readonly appVersion: string;
  readonly buildNumber: string | null;
  readonly build: BuildIdentity;
  readonly applyTheme: (theme: ThemePreference) => void;
  readonly savePreferences: (preferences: PreferencesState) => Promise<void>;
  /** A non-fatal problem worth a developer's attention (a preference that could not be saved). */
  readonly reportWarning: (message: string, error: Error) => void;
}

export function createAppRuntime(inputs: AppRuntimeInputs): AppRuntime {
  const envResult = resolveMobileEnv(inputs.rawEnv);
  if (!envResult.ok) {
    const { variable, message, example } = envResult.issue;
    return { kind: "configError", issue: { subject: variable, message, example } };
  }
  const queryClient = createMobileQueryClient();
  const sessionStore = createSessionStore({
    clearServerState: (): void => {
      clearQueryClient(queryClient);
    },
  });
  const preferencesStore = createPreferencesStore({
    applyTheme: inputs.applyTheme,
    save: inputs.savePreferences,
    onSaveFailed: (error: Error): void => {
      inputs.reportWarning("A preference could not be saved; it applies until the app restarts.", error);
    },
  });
  const resetAppLock = async (): Promise<void> => {
    preferencesStore.dispatch(preferencesActions.appLockTurnedOff());
    await forgetEnrollment();
  };
  return {
    kind: "ready",
    env: envResult.env,
    appName: inputs.appName,
    appVersion: inputs.appVersion,
    buildNumber: inputs.buildNumber,
    build: inputs.build,
    queryClient,
    sessionStore,
    preferencesStore,
    resetAppLock,
  };
}

/** The start sequence: the stored preferences (the theme is applied before the first frame). */
export async function startAppRuntime(
  runtime: ReadyAppRuntime,
  loadPreferences: () => Promise<PreferencesState>
): Promise<void> {
  const preferences = await loadPreferences();
  runtime.preferencesStore.dispatch(preferencesActions.restored(preferences));
}

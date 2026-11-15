import { installCrashReporter, NO_CRASH_REPORTER } from "./crash-reporter";

/**
 * Installs the crash reporter at start-up (enhancement 6.2). This app runs in Expo Go, which has no
 * crash-reporting SDK (rules/04: only modules Expo Go includes), so it installs the reporter that records
 * nothing; caught errors still reach `reportError`, and a product that leaves Expo Go installs a real
 * reporter (Firebase Crashlytics in the starter kit) here, with nothing else changing.
 */
export function startCrashReporting(_collect: boolean, _warn: (message: string, error: Error) => void): Promise<void> {
  installCrashReporter(NO_CRASH_REPORTER);
  return Promise.resolve();
}

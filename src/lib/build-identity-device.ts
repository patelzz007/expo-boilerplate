// The build identity read from the device (build-identity.ts). The boilerplate runs in Expo Go and
// local builds, with no EAS Update (no expo-updates) and no expo-application: there is no channel, no
// running update and no install time of this app's own, so a debug build is `development`, a local
// release is `local`, and the line shows the build type and version only.

import { resolveBuildKind, type BuildIdentity } from "./build-identity";

const NO_INSTALL_TIME: Promise<Date | null> = Promise.resolve(null);

export function readBuildIdentity(): BuildIdentity {
  return {
    kind: resolveBuildKind({ isDevelopment: __DEV__, channel: null }),
    runningUpdateCreatedAt: null,
    isEmbeddedLaunch: true,
    readInstalledAt: (): Promise<Date | null> => NO_INSTALL_TIME,
  };
}

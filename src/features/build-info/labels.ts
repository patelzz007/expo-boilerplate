// ============================================
// labels.ts - the build line's words
// ============================================
// The drawer's footer, the sign-in panel and Settings → About name the build the same way:
// "Development build · Version 1.0.0" (the starter kit ships these in four languages; the boilerplate in
// English).

import type { BuildKind, BuildMomentKind } from "../../lib/build-identity";

export interface BuildInfoLabels {
  /** Settings → About's row for the build type. */
  readonly buildType: string;
  readonly kinds: Readonly<Record<BuildKind, string>>;
  /** The moment's own word, as Settings → About's row label. */
  readonly moments: Readonly<Record<BuildMomentKind, string>>;
  readonly version: (appVersion: string, buildNumber: string | null) => string;
  /** The first line: the build type and the version. */
  readonly summary: (kind: string, version: string) => string;
  /** The second line: the moment's word and when. */
  readonly moment: (word: string, when: string) => string;
}

export const BUILD_INFO_LABELS: BuildInfoLabels = {
  buildType: "Build type",
  kinds: {
    development: "Development build",
    preview: "Preview build",
    production: "Production build",
    local: "Local release build",
  },
  moments: { built: "Built", updated: "Updated", installed: "Installed" },
  version: (appVersion: string, buildNumber: string | null): string =>
    buildNumber === null ? `Version ${appVersion}` : `Version ${appVersion} (${buildNumber})`,
  summary: (kind: string, version: string): string => `${kind} · ${version}`,
  moment: (word: string, when: string): string => `${word} ${when}`,
};

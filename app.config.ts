// ============================================
// app.config.ts - the app's identity and build-time switches, over app.json
// ============================================
// Read by the Expo CLI on the developer's machine (and by a native build), never
// bundled into the app. Expo reads app.json first and hands it in as `config`:
// app.json keeps the native configuration (plugins, splash, icon), and this file
// adds what comes from the environment, read and validated once by
// build-env/app-config-env.ts (the build's twin of src/lib/env.ts), as in the starter kit:
// - the app's identity: MOBILE_APP_NAME, MOBILE_APP_SLUG, MOBILE_BUNDLE_ID and
//   MOBILE_SCHEME, defaulting to app.json's values. Products built on the
//   boilerplate rename the app with these variables, never by editing a file.
// - EXPO_PUBLIC_ALLOW_LAN_HTTP_API: a LAN test APK's plain-http permission
//   (config-plugins/lan-http-api.ts), written into the generated manifest at
//   prebuild.
// A wrong value stops `expo start` / `expo export` / prebuild with the variable's name.

import type { ConfigContext, ExpoConfig } from "expo/config";

// With its extension: Expo's config loader (Node, not Metro) resolves only explicit `.ts` paths from here.
import { readAppConfigEnv } from "./build-env/app-config-env.ts";

export default function appConfig({ config }: ConfigContext): ExpoConfig {
  const identity = readAppConfigEnv();
  const lanHttpApi = identity.EXPO_PUBLIC_ALLOW_LAN_HTTP_API;
  return {
    ...config,
    name: identity.MOBILE_APP_NAME,
    slug: identity.MOBILE_APP_SLUG,
    scheme: identity.MOBILE_SCHEME,
    ios: { ...config.ios, bundleIdentifier: identity.MOBILE_BUNDLE_ID },
    android: { ...config.android, package: identity.MOBILE_BUNDLE_ID },
    plugins: [
      ...(config.plugins ?? []),
      // A LAN test APK only: plain http to the developer's machine (off, and https-only, in every other build).
      ["./config-plugins/lan-http-api.ts", { enabled: lanHttpApi }],
    ],
  };
}

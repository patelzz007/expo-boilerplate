// ============================================
// build-env/app-config-env.ts - the build's configuration, validated with zod
// ============================================
// The build-time twin of src/lib/env.ts, as in the starter kit. app.config.ts runs on the build machine (the
// Expo CLI, a native build), never in the app, and its values become the native project: the app's identity
// over app.json's, and a LAN test APK's plain-http permission. This module is the ONLY build-side reader of
// `process.env` (lint-enforced, oxlint.config.mts); src/lib/env.ts is the only app-side one. A wrong value
// stops `expo start` / `expo export` / prebuild with every wrong variable's name.

import { z } from "zod";

/** Longest display name the home screens of both platforms show without truncating. */
export const APP_NAME_MAX_LENGTH = 30;

/** An Expo slug: lower-case letters, digits and dashes. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * A bundle id valid on BOTH platforms: reverse-DNS segments of letters and digits, each starting with a letter
 * (Android package names forbid dashes, iOS bundle ids forbid underscores; neither is allowed here).
 */
const BUNDLE_ID_PATTERN = /^[a-zA-Z][a-zA-Z0-9]*(?:\.[a-zA-Z][a-zA-Z0-9]*)+$/;

/** A URL scheme (RFC 3986): a letter, then letters, digits, `+`, `-` or `.`. */
const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*$/;

/** app.json's identity: what the app is called when no MOBILE_* variable says otherwise. */
export const DEFAULT_IDENTITY = {
  name: "hello-world",
  slug: "hello-world",
  bundleId: "com.bishen.helloworld",
  scheme: "hello-world",
} satisfies Readonly<Record<string, string>>;

/** A variable left empty (`FOO=`) is the same as one not set, so its default applies. */
function blankAsUnset(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed === "" ? undefined : trimmed;
}

/** A variable before its own rule: trimmed, and empty as unset. Each field pipes it into that rule. */
const VariableSchema = z.string().optional().transform(blankAsUnset);

const AppConfigEnvSchema = z.object({
  MOBILE_APP_NAME: VariableSchema.pipe(z.string().min(1).max(APP_NAME_MAX_LENGTH).default(DEFAULT_IDENTITY.name)),
  MOBILE_APP_SLUG: VariableSchema.pipe(
    z.string().regex(SLUG_PATTERN, "must be lower-case letters, digits and dashes").default(DEFAULT_IDENTITY.slug)
  ),
  MOBILE_BUNDLE_ID: VariableSchema.pipe(
    z
      .string()
      .regex(BUNDLE_ID_PATTERN, "must be reverse-DNS segments of letters and digits, e.g. com.example.app")
      .default(DEFAULT_IDENTITY.bundleId)
  ),
  MOBILE_SCHEME: VariableSchema.pipe(
    z
      .string()
      .regex(SCHEME_PATTERN, "must be a URL scheme: a lower-case letter, then letters, digits, +, - or .")
      .default(DEFAULT_IDENTITY.scheme)
  ),
  /**
   * A test APK that talks to an API on the developer's machine over the LAN in plain http
   * (config-plugins/lan-http-api.ts; src/lib/env.ts reads the same variable in the app). Read here because the
   * permission is written into the generated manifest at prebuild.
   */
  EXPO_PUBLIC_ALLOW_LAN_HTTP_API: VariableSchema.pipe(
    z.enum(["true", "false"], "must be true or false, or left unset").optional()
  ).transform((flag): boolean => flag === "true"),
});

export type AppConfigEnv = z.output<typeof AppConfigEnvSchema>;

/** The variables this module reads, by name. */
export type AppConfigEnvInput = Readonly<Partial<Record<keyof z.input<typeof AppConfigEnvSchema>, string | undefined>>>;

/** Validates the build's variables; throws one error naming every wrong one. */
export function parseAppConfigEnv(input: AppConfigEnvInput): AppConfigEnv {
  const parsed = AppConfigEnvSchema.safeParse(input);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((issue): string => `${issue.path.join(".")}: ${issue.message}`).join("; ");
    throw new Error(`Invalid build configuration (build-env/app-config-env.ts) — ${problems}`);
  }
  return parsed.data;
}

/** The build's variables, from this process's environment. Each is named literally, so the list above is the whole surface. */
export function readAppConfigEnv(): AppConfigEnv {
  return parseAppConfigEnv({
    MOBILE_APP_NAME: process.env.MOBILE_APP_NAME,
    MOBILE_APP_SLUG: process.env.MOBILE_APP_SLUG,
    MOBILE_BUNDLE_ID: process.env.MOBILE_BUNDLE_ID,
    MOBILE_SCHEME: process.env.MOBILE_SCHEME,
    EXPO_PUBLIC_ALLOW_LAN_HTTP_API: process.env.EXPO_PUBLIC_ALLOW_LAN_HTTP_API,
  });
}

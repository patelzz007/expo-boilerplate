// ============================================
// scripts/lib/device-tests.ts — the pieces of `pnpm e2e:device` (enhancement 3.7)
// ============================================
// The Maestro flows in .maestro/ drive the boilerplate in Expo Go on a connected phone or emulator. Expo Go
// is the app Maestro launches; the flows open this machine's Metro in it (`exp://127.0.0.1:<port>`), which
// the phone reaches over USB through `adb reverse`. Pure, so unit-tested without a phone.

/// <reference types="node" />

import { z } from "zod";

/** The process environment as these helpers read it (no variable is required). */
export type Environment = Readonly<Record<string, string | undefined>>;

/** Expo Go's Android id: the app the flows launch (the boilerplate runs inside it). */
export const EXPO_GO_APP_ID = "host.exp.exponent";

/**
 * The Metro port the flows open. Not Metro's own default (8081), so the boilerplate's Metro can run
 * beside another project's, as it does on a machine that also develops the starter kit.
 */
export const DEFAULT_METRO_PORT = 8082;

/** TCP ports run from 1 to 65535. */
const LOWEST_PORT = 1;
const HIGHEST_PORT = 65_535;
const PortSchema = z.coerce.number().int().min(LOWEST_PORT).max(HIGHEST_PORT);

/** `METRO_PORT` from the environment, or the default; anything that is not a port is refused. */
export function metroPortOf(environment: Environment): number {
  const { METRO_PORT: port } = environment;
  return port === undefined ? DEFAULT_METRO_PORT : PortSchema.parse(port);
}

/**
 * `maestro test`'s arguments: the flows folder, the app and port every flow reads, that the app runs in Expo Go
 * (.maestro/subflows/signed-in.yaml opens Metro's link only then), then the caller's own.
 */
export function maestroArgs(port: number, extra: readonly string[]): string[] {
  return [
    "test",
    ".maestro",
    "-e",
    `APP_ID=${EXPO_GO_APP_ID}`,
    "-e",
    `METRO_PORT=${String(port)}`,
    "-e",
    "EXPO_GO=true",
    ...extra,
  ];
}

/** What Maestro is told on top of the caller's environment: no anonymous analytics, no upsell notices. */
export interface MaestroSettings {
  readonly MAESTRO_CLI_NO_ANALYTICS: "1";
  readonly MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: "true";
}

/** Maestro's environment: the caller's (whatever its type), with its analytics and upsell notices off. */
export function maestroEnv<TEnvironment extends Environment>(base: TEnvironment): TEnvironment & MaestroSettings {
  return { ...base, MAESTRO_CLI_NO_ANALYTICS: "1", MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: "true" };
}

/** `adb reverse`'s arguments: the phone's Metro port to this machine's. */
export function metroLinkArgs(port: number): string[] {
  return ["reverse", `tcp:${String(port)}`, `tcp:${String(port)}`];
}

/** The arguments after `--` (pnpm passes the separator through), for Maestro. */
export function extraArgsOf(argv: readonly string[]): string[] {
  return argv.filter((argument: string): boolean => argument !== "--");
}

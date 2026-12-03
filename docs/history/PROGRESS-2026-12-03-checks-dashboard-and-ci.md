# 2026-12-03 — the starter kit's checks dashboard, git hooks, ci:local, CI and a device e2e

The owner asked for the starter kit's push dashboard (with its new coverage views) here too, GitHub CI/CD, and the
whole `format → lint → typecheck → test → test:e2e → ci:local` gate runnable in this repository. For `test:e2e` the
owner chose a release APK on an Android emulator, as the starter kit's mobile nightly runs it.

## What was added

| Area | Change |
| --- | --- |
| `tooling/checks/terminal-progress/` | The starter kit's dashboard module, the same code, with its tests |
| `tooling/checks/run-suites/` | Runs a task's suites the way turbo prints them, so each suite shows as a package with its files, time and coverage |
| `tooling/checks/check-plan.ts` | One list: `lint` (format, oxlint, routes, showcase, Expo SDK versions offline), `typecheck` (app, tooling), `test` (jest-expo, tooling's Vitest), the CI steps, the pre-push steps |
| `tooling/checks/mobile-e2e/` | `pnpm test:e2e`: uses a running emulator or boots one headless (`ANDROID_AVD`), builds the release APK as an internal test build (`EXPO_PUBLIC_SHOW_DEMO_ACCOUNT=true`), installs it, runs the Maestro flows, shuts down the emulator it booted; never a phone on USB. `-- --skip-build` reuses the APK |
| `tooling/checks/ci-local/`, `hooks/`, `.husky/` | `pnpm ci:local`; `git commit` formats and lints the staged code; `git push` runs lint, typecheck, unit tests |
| `tooling/checks/package.json`, `tsconfig.json`, `vitest.config.ts` | The tooling is ES modules (the app is CommonJS), on its own compiler options, tested with Vitest at 100 % |
| `.github/workflows/ci.yml` | Lint, typecheck, unit tests on every pull request and push to `main` |
| `.github/workflows/mobile-nightly.yml` | Nightly + on demand: `pnpm test:e2e` on an emulator (android-emulator-runner), the Maestro report uploaded |
| `jest.config.js` | Coverage reported (`text-summary`), as the starter kit's mobile app does; no floor yet (below) |
| `package.json` | Scripts through run-suites; `test:e2e`, `ci:local`, `prepare: husky`; `packageManager: pnpm@12.25.1`; `engines.node >= 24`; vitest, coverage-v8, husky, lint-staged |
| `pnpm-workspace.yaml` | `@tanstack/react-table`'s agent skills denied, as in the starter kit |

## Real problems found (fixed)

| Where | Problem | Fix |
| --- | --- | --- |
| `.maestro/subflows/signed-in.yaml` | Only ever ran in Expo Go on a phone that had finished onboarding: a fresh install opens on onboarding, so every flow timed out | Waits for onboarding too and taps Skip (as the starter kit's flows do); opens Metro's link only with `EXPO_GO=true` |
| `.maestro/sign-in.yaml` | Tapped `tab-index`, but Home's tab became the `(home)` group: the flow could not pass | `tab-\(home\)` (ids are regular expressions); `test/__tests__/maestro-tab-ids.test.ts` checks every flow's tab id against `APP_TABS` (fails on the old id) |

## Found, not fixed (follow-up)

About 28 source files are loaded by no test (route screens such as `settings/security.tsx`, `team/[id].tsx`, libs such
as `error-messages.ts`, `device-runtime.ts`). Jest can't instrument them with the app's Babel config and leaves them
out of the totals ("Failed to collect coverage"), so the reported 98 % reads high. A coverage floor waits until they
have tests.

## Round 27: the package board beside the Live stream

Synced from the starter kit (its `docs/history/PROGRESS-2026-11-24.md`, Round 27): from 132 columns the Live view
shows a board of every suite beside the file stream (bar against the last green run's file count, files, S/B/F/L,
time, slowest files below), and the dashboard uses up to 200 columns instead of 140. The history file now keeps each
suite's file count (`packageFiles`).

## Machine note

The `Medium_Phone_API_36.1` emulator on the owner's Mac has no free internal storage ("Requested internal only, but
not enough space" on install); `ANDROID_AVD=Pixel_9_Pro_XL` was used. Its data was not wiped.

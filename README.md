![Expo Boilerplate](docs/images/banner.jpg)

# Expo Boilerplate

A production-grade React Native starter on **Expo SDK 58**. It ships a complete app shell (onboarding, sign-in, a collapsing header, drawer and floating tab navigation), three themes, a 70-component UI kit, a PDF viewer, a QR scanner and a live API example. It is typed end to end, tested, and runs in **Expo Go** with no backend.

![Expo SDK 58](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo&logoColor=white)
![React Native 0.88](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-12-F69220?logo=pnpm&logoColor=white)

![Home, a team member's details, Analytics and Home in dark mode](docs/images/showcase.png)

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Testing and quality gate](#testing-and-quality-gate)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## Features

| Area | What you get |
|---|---|
| **App shell** | Onboarding, then sign-in, sign-up and forgot-password. Signed-in screens share one page header that collapses as you scroll, a side drawer and a floating tab bar. Tabs preload on idle, so the first switch is instant. |
| **Edge to edge** | The app draws under the status bar and navigation bar, and the status bar icons follow the theme. |
| **Theming** | Light, Dark and Nord themes, or follow the system. Light and dark are a monochrome slate system with a fixed type scale (`text-h1` … `text-overline`), 48 pt buttons and inputs and 12 pt card corners; fields take the colour of the surface they sit on. The tokens are generated from one source (`src/tokens/`) and applied with Uniwind. |
| **UI kit** | 70+ accessible components in `src/ui/`: buttons, fields, date pickers, sheets, dialogs, toasts, skeletons, charts, tables, timelines and more. They are browsable in-app under **Settings → Components**. |
| **Data** | TanStack Query for server state, with a live example: Home lists team members from [JSONPlaceholder](https://jsonplaceholder.typicode.com) with server-side pagination (Previous / Next, with the page in the URL as `?page=`; the current page stays on screen while the next loads). Tapping a person opens their details page (contact, address, company). Responses are parsed with zod and each page and person is cached. Skeleton loaders, retry, a not-found state and pull-to-refresh are included. |
| **Forms** | TanStack Form with zod validation: sign-in, sign-up, forgot password, change password, profile. |
| **Account** | Profile, security (change password), signed-in devices with revoke and "sign out everywhere", all on local sample data. |
| **App lock** | Opt-in under **Settings → App lock**: one face, fingerprint or passcode check turns it on or off, then the app locks when you come back after the chosen time (immediately, 1 minute or 5 minutes) and a cover hides it in the app switcher. If the phone's biometrics change, the lock turns itself off and you sign in again. Device-only (`expo-local-authentication`, saved in Secure Store). |
| **Notifications** | The header's bell opens an inbox: unread marked, a broadcast's full message unfolded in place (rich text, copyable codes), mark read, mark all read, archive and report. **Notification settings** has a switch per kind of message and channel (locked and unavailable ones say why), quiet hours, a digest, and offers per store with leave. The notices are sample data; the settings are saved on the phone (Secure Store). |
| **Analytics** | An activity dashboard with 7-day, 30-day, 90-day and custom ranges, an interactive chart and stat tiles. |
| **Documents** | A PDF viewer (pick a file or open a sample) and a QR scanner that copies results and opens links. |
| **Quality** | Strict TypeScript (tsrs), type-aware oxlint with house rules, oxfmt, and 1,100+ jest-expo tests. |

## Screenshots

All screens below were captured from the app running in Expo Go (Android, Pixel 9 Pro XL).

### Team members (live API)

| List with pagination | Page 2 | Details loading | Team member |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/team-members.png" width="200" alt="Team members, page 1 of 3" /> | <img src="docs/images/screens/team-members-page-2.png" width="200" alt="Team members, page 2 of 3" /> | <img src="docs/images/screens/team-member-loading.png" width="200" alt="Team member details loading with a skeleton" /> | <img src="docs/images/screens/team-member.png" width="200" alt="A team member's contact, address and company details" /> |

### Onboarding and sign-in

| Onboarding | Sign in | Home | Home (dark) |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/onboarding.png" width="200" alt="Onboarding" /> | <img src="docs/images/screens/sign-in.png" width="200" alt="Sign in" /> | <img src="docs/images/screens/home.png" width="200" alt="Home" /> | <img src="docs/images/screens/home-dark.png" width="200" alt="Home in dark mode" /> |

### Navigation and tabs

| Drawer | Analytics | Analytics (Nord) | Search |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/drawer.png" width="200" alt="Navigation drawer" /> | <img src="docs/images/screens/analytics.png" width="200" alt="Analytics" /> | <img src="docs/images/screens/analytics-nord.png" width="200" alt="Analytics in the Nord theme" /> | <img src="docs/images/screens/search.png" width="200" alt="Search" /> |

### Account and settings

| Profile | Settings | Security | Signed-in devices |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/profile.png" width="200" alt="Profile" /> | <img src="docs/images/screens/settings.png" width="200" alt="Settings" /> | <img src="docs/images/screens/security.png" width="200" alt="Security" /> | <img src="docs/images/screens/devices.png" width="200" alt="Signed-in devices" /> |

### Tools

| Appearance | Components | PDF viewer | QR scanner |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/appearance.png" width="200" alt="Appearance" /> | <img src="docs/images/screens/components.png" width="200" alt="Component gallery" /> | <img src="docs/images/screens/pdf-viewer.png" width="200" alt="PDF viewer" /> | <img src="docs/images/screens/qr-scanner.png" width="200" alt="QR scanner" /> |

### Themes

Beyond Light, Dark and Nord, the app has three dark themes of its own, chosen in **Settings → Appearance**: Current Dark (pure greys), Harbour (a deep blue slate with a cornflower accent) and Mocha (warm coffee greys).

| Current Dark: Home | Side menu | Analytics | Settings |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/theme-current-dark-home.png" width="200" alt="Current Dark Home" /> | <img src="docs/images/screens/theme-current-dark-drawer.png" width="200" alt="Current Dark side menu" /> | <img src="docs/images/screens/theme-current-dark-analytics.png" width="200" alt="Current Dark Analytics" /> | <img src="docs/images/screens/theme-current-dark-settings.png" width="200" alt="Current Dark Settings" /> |

| Harbour: Home | Side menu | Analytics | Settings |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/theme-harbour-home.png" width="200" alt="Harbour Home" /> | <img src="docs/images/screens/theme-harbour-drawer.png" width="200" alt="Harbour side menu" /> | <img src="docs/images/screens/theme-harbour-analytics.png" width="200" alt="Harbour Analytics" /> | <img src="docs/images/screens/theme-harbour-settings.png" width="200" alt="Harbour Settings" /> |

| Mocha: Home | Side menu | Analytics | Settings |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/theme-mocha-home.png" width="200" alt="Mocha Home" /> | <img src="docs/images/screens/theme-mocha-drawer.png" width="200" alt="Mocha side menu" /> | <img src="docs/images/screens/theme-mocha-analytics.png" width="200" alt="Mocha Analytics" /> | <img src="docs/images/screens/theme-mocha-settings.png" width="200" alt="Mocha Settings" /> |

### Side menu

The side menu comes in five looks, chosen in **Settings → Appearance** and saved on the device. Centred dark is the default.

| Centred dark (default) | Compact dark | Soft with sheet | Centred soft | Compact soft |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/images/screens/drawer.png" width="200" alt="Centred dark side menu" /> | <img src="docs/images/screens/drawer-compact-dark.png" width="200" alt="Compact dark side menu" /> | <img src="docs/images/screens/drawer-soft-sheet.png" width="200" alt="Soft with sheet side menu" /> | <img src="docs/images/screens/drawer-centred-soft.png" width="200" alt="Centred soft side menu" /> | <img src="docs/images/screens/drawer-compact-soft.png" width="200" alt="Compact soft side menu" /> |

## Tech stack

| Concern | Choice |
|---|---|
| Runtime | Expo SDK 58 · React Native 0.88 · React 19.3 · Hermes |
| Routing | Expo Router (typed routes) |
| Styling | Uniwind (Tailwind CSS v4) with generated design tokens |
| Server state | TanStack Query 5 |
| Forms | TanStack Form + zod 4 |
| Client state | Zustand 5 feature stores (reducer + facade pattern) |
| URL state | nuqs, through `src/lib/url-state` (`defineUrlState` / `useUrlState`) with a custom Expo Router adapter |
| Animation | Reanimated 4 + react-native-worklets |
| Icons and fonts | Lucide · Geist, Bricolage Grotesque, Geist Mono |
| Device | expo-camera, expo-secure-store, expo-file-system, expo-document-picker, expo-sharing, expo-haptics |
| Tooling | pnpm 12 · tsrs (type checker) · oxlint (type-aware) · oxfmt · jest-expo |

## Getting started

### Prerequisites

- **Node.js 24** and **pnpm 12**
- **Expo Go 58.0.5 or newer** on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) · [iOS](https://apps.apple.com/app/expo-go/id982107779)), or an Android emulator / iOS simulator

### Run it

```bash
pnpm install
pnpm start            # Metro with a clean cache; scan the QR code with Expo Go
pnpm android          # or open straight on an Android device/emulator
pnpm ios              # or on an iOS simulator
```

Skip the onboarding, then use one of the **Quick sign-in** buttons (Super Admin, Admin or Manager). They appear only in development builds. The demo session lives in memory, so a full reload signs you out.

## Configuration

The app reads its settings from `.env` (git-ignored; copy `.env.example`). Every variable is
explained in `.env.example`; the same variables as the starter kit's mobile app, plus
`EXPO_PUBLIC_API_JSON_PLACEHOLDER`.

| Variable | Read by | Default | What it does |
|---|---|---|---|
| `EXPO_PUBLIC_API_URL` | `src/lib/env.ts` | empty: no API | The API's `https://` address. Left empty here: this app is not connected to an API yet |
| `EXPO_PUBLIC_API_PORT` | `src/lib/env.ts` | `8080` | Added to an `http://` API address that names no port (development, or a LAN test APK) |
| `EXPO_PUBLIC_ALLOW_LAN_HTTP_API` | `src/lib/env.ts`, `app.config.ts` | off | `true`: a release build may use `http://` to a private LAN address (a test APK; run `expo prebuild` after changing it). Never for a store build |
| `EXPO_PUBLIC_IOS_STORE_URL`, `EXPO_PUBLIC_ANDROID_STORE_URL` | `src/lib/env.ts` | empty | Store pages for an "Update required" screen (`https://` only) |
| `EXPO_PUBLIC_SHOW_DEMO_ACCOUNT` | `src/lib/env.ts` | off | `true`: the quick sign-in buttons in a release build too (a test APK; the demo passwords are then inside it) |
| `EXPO_PUBLIC_API_JSON_PLACEHOLDER` | `src/lib/env.ts` | `https://jsonplaceholder.typicode.com` | The public demo API the Team list reads (`https://` only) |
| `EXPO_PUBLIC_SHOWCASE` | `src/lib/env.ts` | off | `true`: the component showcase (`/showcase`) in a release build too (an internal build for the team). Always on in development; never in a store build |
| `MOBILE_APP_NAME`, `MOBILE_APP_SLUG`, `MOBILE_BUNDLE_ID`, `MOBILE_SCHEME` | `app.config.ts` | `app.json`'s values | The app's name, Expo slug, package / bundle id and URL scheme. Rename the app here, never in code |

`EXPO_PUBLIC_*` values are baked into the app when it is bundled and are public: never put a secret
in one. A value the app does not accept shows a configuration error screen naming the variable and
an example; a wrong `MOBILE_*` value stops `expo start` with the variable's name. Change a value,
then restart Expo (`pnpm start`), or rebuild an installed app. Building an APK, AAB or iOS app:
[docs/building-installable-apps.md](docs/building-installable-apps.md).

## Scripts

| Command | What it does |
|---|---|
| `pnpm start` | Start Metro (always with `--clear`) |
| `pnpm android` / `pnpm ios` | Start Metro and open the app on a device or simulator |
| `pnpm format` | Format with oxfmt (sorts Tailwind classes), then `oxlint --fix` |
| `pnpm lint` | Format check, type-aware oxlint (zero warnings), the generated routes and showcase are fresh, Expo SDK versions aligned |
| `pnpm typecheck` | `tsrs --noEmit`: the app, then the tooling |
| `pnpm test` | jest-expo test suite (with coverage), then the tooling's Vitest suite |
| `pnpm test:e2e` | The Maestro flows against a release build on an Android emulator (boots one when none is running); `-- --skip-build` reuses the last APK |
| `pnpm ci:local` | Every CI step on this machine, on a live dashboard (`--skip-e2e`, `--e2e-only`, `--only lint,test`) |
| `pnpm tokens:generate` | Rebuild `src/styles/tokens.css` and launch colours from `src/tokens/` |
| `pnpm prebuild` | Generate the native `ios/` and `android/` projects |
| `pnpm e2e:device` | The Maestro flows in `.maestro/` (sign in, inbox, settings, QR scanner) on a connected phone or emulator, in Expo Go. Start Metro first with `pnpm start --port 8082` (or set `METRO_PORT`); extra Maestro options go after `--` |

## Project structure

```text
index.ts                 entry point: URL polyfill, then Expo Router
global.css               Tailwind + Uniwind + generated tokens + font utilities
src/
  app/                   routes (Expo Router)
    auth/                everything in front of the auth wall, at /auth/…: onboarding.tsx, and (forms)/ — sign-in,
                         sign-up, forgot-password — inside the AuthShell
    (app)/               signed-in screens: (home)/ (Home + team/[id]), analytics, search, profile, settings/*
  runtime/               app runtime, root providers, root navigator and guard
  features/              app features, one folder each
    app-shell/           shared header, scroll-linked collapse, layout
    app-drawer/          side drawer
    navigation/          floating tab bar, route headings, tab preloading
    app-lock/            the app lock: owner check, enrollment fingerprint, lock-on-resume policy
    preferences/         theme and app lock preferences (Zustand store + secure-store persistence)
    session/             demo session store
    sample-users/        live API example: paged list + details (fetch + zod + TanStack Query + skeletons)
    pdf-viewer/  qr-scanner/  toast/
    showcase/            the UI kit's component showcase (/showcase): every component live, its code, docs and Do / Don't pairs;
                         generated modules from `pnpm run showcase:generate` (scripts/generate-showcase.ts), in a build that
                         carries it (development, or EXPO_PUBLIC_SHOWCASE=true)
  contexts/              domain areas: identity (auth, devices, profile), reporting
  components/            app-level building blocks: Screen, PageHeader, drawer, tab bar, charts
  lib/                   query client, fonts, secure store, motion helpers
  ui/                    the UI kit (components + lib)
  tokens/                design-token source → src/styles/tokens.css
  shared/                shared schemas and helpers
modules/pdf-renderer/    local Expo module for native PDF rendering
config-plugins/          Expo config plugins
rules/                   engineering rules (read by humans and AI agents)
docs/                    guides and images
test/                    Jest fakes and harness for native boundaries
```

## How it works

- **Entry point.** `package.json` `main` is `index.ts`. It loads `react-native-url-polyfill` first (React Native's `URL` is incomplete), then `expo-router/entry`.
- **Routing and guard.** `src/runtime/` restores preferences, applies the theme and picks the first route: onboarding, sign-in or the app. Typed routes come from Expo Router.
- **App shell.** Every signed-in screen renders inside `<Screen>`, which sits under one shared `PageHeader`. Scrolling drives a Reanimated shared value: the subtitle fades and the header slims down, while the menu, title and bell stay visible. Content sits on a sheet with a curved top.
- **Styling.** Use only `className` utilities over semantic tokens (`bg-card`, `text-muted-foreground`, …). Colour literals and inline style objects fail lint. Colour props take `accent-*` classes. Third-party components get `withUniwind(...)` once.
- **Themes.** Edit `src/tokens/`, run `pnpm tokens:generate`, and Uniwind switches between `light`, `dark` and `nord` at runtime. A test fails if the generated CSS is stale.
- **Server state.** Each feature centralises its query keys and parses responses with zod once, at the boundary. See `src/features/sample-users/` for the full pattern: a paged list (`useSampleUsersPage`, keyed by page and page size, keeping the previous page as placeholder data) and a detail query (`useSampleUserDetails`, keyed by id). It never retries a 404.
- **URL state.** Shareable, deep-linkable screen state (a list's page, filters, sort) lives in the route's params, not in `useState`. Declare it once with `defineUrlState` (zod per param; a bad or missing value falls back to its default), then read and write it with `useUrlState`. The engine is [nuqs](https://nuqs.dev) behind a custom Expo Router adapter (`src/lib/url-state/url-state-provider.tsx`), so screens never import nuqs. Home's page works this way: `/?page=2` opens page 2, and a page past the end settles on the last one. On a phone, updates replace the screen's params in place, so Back leaves the screen instead of stepping through pages. URL state is for deep links and shareable state; it doesn't survive an app restart.
- **Dynamic routes.** Routes with a parameter (`/team/[id]`) live in `DYNAMIC_ROUTES` (`src/runtime/routes.ts`). They are pushed through an href helper (`teamMemberHref(id)`), and their params are parsed with zod before use.
- **Storage.** Use `expo-secure-store` only, with values parsed by zod on read. Never AsyncStorage.
- **App lock.** `src/features/app-lock/` puts `expo-local-authentication` in front of the session (Secure Store's own `requireAuthentication` is unsupported in Expo Go). The session store has a `locked` state that keeps who is signed in, so unlocking returns to the same demo session; the root guard shows only `/lock` while locked. The demo session lives in memory, so a cold start always begins signed out and the lock asks only on a return from the background.
- **Expo Go limits.** The app lock works in Expo Go; on iPhone it asks for the device passcode there, because Face ID needs a real build. The QR scanner works in Expo Go. The PDF viewer's native page renderer needs a development build; in Expo Go it falls back to opening the PDF in another app.

## Testing and quality gate

Tests sit next to the code in `__tests__/` folders. `jest.setup.ts` mocks only native boundaries (secure store, Uniwind, blur, keyboard, worklets, file system, camera).

Every change must pass, in order:

```bash
pnpm format       # then:
pnpm lint         # zero errors and warnings; routes, showcase and Expo SDK versions checked too
pnpm typecheck    # zero errors
pnpm test         # all green
pnpm test:e2e     # the device flows on an emulator
pnpm ci:local     # every CI step again, on the dashboard
```

Disabling a rule, `@ts-ignore`, casts and skipped tests are not accepted ways to pass the gate.

**One plan, three places.** `tooling/checks/check-plan.ts` lists the steps. GitHub runs lint, typecheck and the unit tests on every pull request and push to `main` (`.github/workflows/ci.yml`) and the device flows every night or on demand (`mobile-nightly.yml`); `pnpm ci:local` runs them all on your machine; the git hooks run the quick ones (`git commit`: format and lint the staged files; `git push`: lint, typecheck, unit tests). A test fails if the workflows and the plan drift apart.

The hooks and `ci:local` show a live dashboard, the same as the starter kit's: each step, the time left, test files as they finish, passed and failed counts, and coverage (statements, branches, functions, lines). Keys `1`–`7` switch views (Live, Packages, Slowest, Problems, Log, Changes, Coverage); `?` lists the rest. From 132 columns, Live puts a board of every suite (bar, files, coverage, time) beside the file stream. Logs and timings go to `.artifacts/ci/`.

### Device tests (Maestro)

The flows drive the app the way a person would, in Expo Go on a phone or emulator connected over USB (`adb devices`). They never clear data: a signed-out app signs in with the **Super Admin** demo login.

```bash
pnpm start --port 8082   # terminal 1: Metro, on a port of its own
pnpm e2e:device          # terminal 2: links the phone to that port (adb reverse), then runs the flows
```

`pnpm test:e2e` runs the same flows without Metro or Expo Go: it builds a release APK as an internal test build (`EXPO_PUBLIC_SHOW_DEMO_ACCOUNT=true`, for the demo login), installs it on an emulator (the one running, or it boots one headless and shuts it down after; `ANDROID_AVD` picks which) and runs the flows there. It never uses a phone on USB. It needs the Android SDK, Java 17 and Maestro; the nightly workflow runs the same command.

Needs Maestro (`brew install mobile-dev-inc/tap/maestro`) and Expo Go on the device. If Maestro's install fails with "INSTALL_FAILED_VERIFICATION_FAILURE", install its server app once with `adb install -r -t maestro-server.apk` (unzipped from `$(brew --prefix maestro)/libexec/lib/maestro-client.jar`).

## Troubleshooting

| Problem | Fix |
|---|---|
| Expo Go shows a blue **"Something went wrong"** screen | Expo Go is older than SDK 58. Update it from the store. |
| The phone can't reach Metro | Phone and computer must share a network; try `pnpm start --tunnel`. |
| `pnpm install` refuses a fresh release | pnpm's `minimumReleaseAge` requires a version to be a day old. Wait, or approve it interactively. |
| Styles or tokens look stale | `pnpm tokens:generate`, then `pnpm start` (it always clears Metro's cache). |

## Contributing

Read [`AGENTS.md`](AGENTS.md) first, then the documents in [`rules/`](rules/) it routes you to. `CLAUDE.md` and `.cursor/rules/` point AI coding agents at the same rules. Porting notes for the turborepo starter are in [`docs/mobile-shell-porting-guide.md`](docs/mobile-shell-porting-guide.md).

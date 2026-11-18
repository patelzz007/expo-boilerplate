// Every route of the app, by name — screens never hand-type a path (rules/00, "No magic").

import type { Href } from "expo-router";

export const ROUTES = {
  configError: "/config-error",
  /** The app lock, over a signed-in session. */
  lock: "/lock",
  // In front of the auth wall: the auth folder (app/auth).
  onboarding: "/auth/onboarding",
  signIn: "/auth/sign-in",
  signUp: "/auth/sign-up",
  forgotPassword: "/auth/forgot-password",
  home: "/",
  analytics: "/analytics",
  search: "/search",
  profile: "/profile",
  settings: "/settings",
  security: "/settings/security",
  devices: "/settings/devices",
  appearance: "/settings/appearance",
  appLock: "/settings/app-lock",
  /** Read a PDF: one the person picks, or `?url=&name=` pushed by another screen (features/pdf-viewer, ADR 056). */
  pdfViewer: "/settings/pdf-viewer",
  qrScanner: "/settings/qr-scanner",
  /** The inbox, opened from the header's bell (sample notices on this phone). */
  notifications: "/settings/notifications",
  /** What reaches the person, and where (saved on this phone). */
  notificationSettings: "/settings/notification-settings",
  /**
   * The UI kit's component showcase (features/showcase): every component, live, with its code and docs — the web
   * admin's showcase on a phone. `/showcase/<slug>` and `/showcase/<slug>/docs` are its component screens
   * (features/showcase/showcase-routes.ts). Opened from the drawer's Developer section.
   */
  showcase: "/showcase",
} satisfies Record<string, Href>;

/** Any one of the app's routes. */
export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/**
 * Routes with a parameter in their path. They are pushed as `{ pathname, params }` (an href helper
 * beside the screen's feature), never navigated to as a bare path, so they stay out of `ROUTES`.
 */
export const DYNAMIC_ROUTES = {
  /** One team member, by their id: `router.push(teamMemberHref(id))` (features/sample-users). */
  teamMember: "/team/[id]",
} satisfies Record<string, Href>;

/** The paths DYNAMIC_ROUTES.teamMember resolves to ("/team/3"), for code that maps a path back to its screen. */
export const TEAM_MEMBER_PATH = /^\/team\/[^/]+$/;

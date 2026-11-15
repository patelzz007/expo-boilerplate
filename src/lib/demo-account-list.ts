// ============================================
// demo-account-list.ts — the demo logins the sign-in screen offers
// ============================================
// The local demo session's accounts (the app is UI-only: they open nothing
// real). NEVER import this file directly: only `loadBundledDemoAccounts`
// (lib/env.ts) does, inside a branch Metro removes from a release bundle that
// was not built with `EXPO_PUBLIC_SHOW_DEMO_ACCOUNT=true` — together with this
// module, so these passwords never ship in a store build (ADR 042). It lives in
// lib/ because env.ts, the one file that may read the flag, imports it.

import { PERMISSION, type CapabilitySlug } from "@/shared";

/** A one-tap demo login: the button's label, who it signs in as, the credentials it fills in, and what it may see. */
export interface DemoAccount {
  readonly label: string;
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
  /** Its role's capabilities, standing in for the API's `GET /auth/permissions` (the drawer and `<Can>` read them). */
  readonly capabilities: readonly CapabilitySlug[];
}

/**
 * What each demo role holds, so signing in as another shows a different drawer: devices are sessions
 * (SESSION LIST), the PDF viewer reads a report (REPORT READ), the QR scanner redeems (REDEMPTION
 * CREATE), the components gallery is a developer tool (DEVTOOLS READ).
 */
const SUPER_ADMIN_CAPABILITIES: readonly CapabilitySlug[] = [
  PERMISSION.SESSION.LIST,
  PERMISSION.REPORT.READ,
  PERMISSION.REDEMPTION.CREATE,
  PERMISSION.DEVTOOLS.READ,
];
const ADMIN_CAPABILITIES: readonly CapabilitySlug[] = [
  PERMISSION.SESSION.LIST,
  PERMISSION.REPORT.READ,
  PERMISSION.DEVTOOLS.READ,
];
const MANAGER_CAPABILITIES: readonly CapabilitySlug[] = [PERMISSION.REPORT.READ, PERMISSION.REDEMPTION.CREATE];

/** The demo logins offered on the sign-in screen (development, and release builds made with the flag). */
export const MOBILE_DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    label: "Super Admin",
    fullName: "Sam Super",
    email: "superadmin@example.com",
    password: "SuperAdmin@123",
    capabilities: SUPER_ADMIN_CAPABILITIES,
  },
  {
    label: "Admin",
    fullName: "Alex Admin",
    email: "admin@example.com",
    password: "Admin@123",
    capabilities: ADMIN_CAPABILITIES,
  },
  {
    label: "Manager",
    fullName: "Morgan Manager",
    email: "manager@example.com",
    password: "Manager@123",
    capabilities: MANAGER_CAPABILITIES,
  },
];

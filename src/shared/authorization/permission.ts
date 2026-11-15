// A subset of the reference starter kit's packages/shared/src/authorization/permission.ts: the platform
// permission registry and slug parsing the drawer's `<Can>` gating needs (the merchant and tenant role
// templates are left out, as this app has no tenants).

import { z } from "zod";

import {
  PermissionActionSchema,
  PermissionResourceSchema,
  type PermissionAction,
  type PermissionResource,
} from "../contexts/authorization/schemas/permission-enums";
import { toPlatformCapabilitySlug, type CapabilitySlug } from "../contexts/authorization/schemas/capabilities";

/**
 * Shared permission vocabulary for the frontend and backend.
 *
 * - `ACTION` / `RESOURCE` are the canonical enum values (`ACTION.DELETE`, `RESOURCE.ORDER`).
 * - `PERMISSION.<RESOURCE>.<ACTION>` is the capability slug the UI checks
 *   (`PERMISSION.ORDER.DELETE` → `"platform:order.delete"`).
 *
 * The database persists `(action, resource, scope)` rows; this module is the
 * only place application code should derive permission identifiers from, so
 * typos such as `"USER:DELTE"` fail at compile time instead of silently denying.
 */

export const ACTION: Readonly<Record<PermissionAction, PermissionAction>> = PermissionActionSchema.enum;

export const RESOURCE: Readonly<Record<PermissionResource, PermissionResource>> = PermissionResourceSchema.enum;

/** Capability slug per action for one resource. */
export type PermissionActionSlugs = Readonly<Record<PermissionAction, CapabilitySlug>>;

/** Full `PERMISSION.<RESOURCE>.<ACTION>` registry. */
export type PermissionRegistry = Readonly<Record<PermissionResource, PermissionActionSlugs>>;

function actionSlugs(resource: PermissionResource): PermissionActionSlugs {
  return {
    CREATE: toPlatformCapabilitySlug("CREATE", resource),
    READ: toPlatformCapabilitySlug("READ", resource),
    UPDATE: toPlatformCapabilitySlug("UPDATE", resource),
    DELETE: toPlatformCapabilitySlug("DELETE", resource),
    LIST: toPlatformCapabilitySlug("LIST", resource),
    PUBLISH: toPlatformCapabilitySlug("PUBLISH", resource),
    APPROVE: toPlatformCapabilitySlug("APPROVE", resource),
    REJECT: toPlatformCapabilitySlug("REJECT", resource),
    SUSPEND: toPlatformCapabilitySlug("SUSPEND", resource),
    BAN: toPlatformCapabilitySlug("BAN", resource),
    UNBAN: toPlatformCapabilitySlug("UNBAN", resource),
    REACTIVATE: toPlatformCapabilitySlug("REACTIVATE", resource),
    UNLOCK: toPlatformCapabilitySlug("UNLOCK", resource),
    REDEEM: toPlatformCapabilitySlug("REDEEM", resource),
  };
}

export const PERMISSION: PermissionRegistry = {
  USER: actionSlugs("USER"),
  PROFILE: actionSlugs("PROFILE"),
  ROLE: actionSlugs("ROLE"),
  PERMISSION: actionSlugs("PERMISSION"),
  ADMIN_DASHBOARD: actionSlugs("ADMIN_DASHBOARD"),
  SYSTEM_SETTINGS: actionSlugs("SYSTEM_SETTINGS"),
  ANALYTICS: actionSlugs("ANALYTICS"),
  AUDIT_LOG: actionSlugs("AUDIT_LOG"),
  REPORT: actionSlugs("REPORT"),
  EMAIL: actionSlugs("EMAIL"),
  GEO: actionSlugs("GEO"),
  REWARD: actionSlugs("REWARD"),
  MERCHANT_ORG: actionSlugs("MERCHANT_ORG"),
  REDEMPTION: actionSlugs("REDEMPTION"),
  SAMPLE_CATEGORY: actionSlugs("SAMPLE_CATEGORY"),
  PRODUCT: actionSlugs("PRODUCT"),
  DEVTOOLS: actionSlugs("DEVTOOLS"),
  ORDER: actionSlugs("ORDER"),
  PAYMENT: actionSlugs("PAYMENT"),
  INVENTORY: actionSlugs("INVENTORY"),
  TENANT: actionSlugs("TENANT"),
  LOCATION: actionSlugs("LOCATION"),
  GITHUB: actionSlugs("GITHUB"),
  GITHUB_PULL_REQUEST: actionSlugs("GITHUB_PULL_REQUEST"),
  KANBAN_TASK: actionSlugs("KANBAN_TASK"),
  KANBAN_BOARD: actionSlugs("KANBAN_BOARD"),
  SERVER_METRIC: actionSlugs("SERVER_METRIC"),
  DATABASE_BACKUP: actionSlugs("DATABASE_BACKUP"),
  LOAD_TEST: actionSlugs("LOAD_TEST"),
  NOTIFICATION: actionSlugs("NOTIFICATION"),
  BROADCAST: actionSlugs("BROADCAST"),
  BROADCAST_REPORT: actionSlugs("BROADCAST_REPORT"),
  RATE_LIMIT: actionSlugs("RATE_LIMIT"),
  CACHE: actionSlugs("CACHE"),
  BACKGROUND_JOB: actionSlugs("BACKGROUND_JOB"),
  STATUS_INCIDENT: actionSlugs("STATUS_INCIDENT"),
  FEATURE_FLAG: actionSlugs("FEATURE_FLAG"),
  MEMBER: actionSlugs("MEMBER"),
  KYB: actionSlugs("KYB"),
  ACCESS_REQUEST: actionSlugs("ACCESS_REQUEST"),
  SUPPORT_ACCESS: actionSlugs("SUPPORT_ACCESS"),
  API_KEY: actionSlugs("API_KEY"),
  INVITE: actionSlugs("INVITE"),
  SESSION: actionSlugs("SESSION"),
  CUSTOMER_BAN: actionSlugs("CUSTOMER_BAN"),
  SHARE: actionSlugs("SHARE"),
  CLAIM: actionSlugs("CLAIM"),
  TERMINAL: actionSlugs("TERMINAL"),
};

export const PermissionPairSchema = z
  .object({
    action: PermissionActionSchema,
    resource: PermissionResourceSchema,
  })
  .strict();

export type PermissionPair = z.output<typeof PermissionPairSchema>;

const PLATFORM_SLUG_PATTERN = /^platform:([a-z0-9_]+)\.([a-z0-9_]+)$/;

/**
 * Parse a platform capability slug back into its `(action, resource)` pair.
 * Returns `null` for non-platform or unknown slugs (fail closed).
 */
export function parsePermissionSlug(slug: string): PermissionPair | null {
  const match = PLATFORM_SLUG_PATTERN.exec(slug);
  if (match === null) {
    return null;
  }
  const resourcePart = match.at(1);
  const actionPart = match.at(2);
  if (resourcePart === undefined || actionPart === undefined) {
    return null;
  }
  const parsed = PermissionPairSchema.safeParse({
    action: actionPart.toUpperCase(),
    resource: resourcePart.toUpperCase(),
  });
  return parsed.success ? parsed.data : null;
}

/**
 * Whether a held permission satisfies a required one: the same action on the same resource. There is
 * no catch-all action (ADR 067 retired `MANAGE`), so a role holds each verb it may use.
 */
export function permissionSatisfies(held: PermissionPair, required: PermissionPair): boolean {
  return held.resource === required.resource && held.action === required.action;
}

/**
 * Baseline grants every authenticated user holds on **their own** records
 * (OWN scope). This is the complete, explicit list — the kernel never infers
 * other self-service rights. Deleting or managing one's own account still
 * requires an assigned permission.
 */
export const IMPLICIT_SELF_GRANTS: readonly PermissionPair[] = [
  { action: "READ", resource: "USER" },
  { action: "UPDATE", resource: "USER" },
  { action: "READ", resource: "PROFILE" },
  { action: "UPDATE", resource: "PROFILE" },
];

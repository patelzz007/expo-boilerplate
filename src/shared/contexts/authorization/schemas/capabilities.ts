// A subset of the reference starter kit's packages/shared capabilities.ts: the slug and how a platform
// permission becomes one (this app reads no capability catalog).

import { z } from "zod";

import type { PermissionActionSchema, PermissionResourceSchema } from "./permission-enums";

/** Dynamic capability slug validated at API boundaries (catalog lives in `capability_definitions`). */
export const CapabilitySlugSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?::[a-z0-9_]+)+(\.[a-z0-9_]+)?$/);

export type CapabilitySlug = z.output<typeof CapabilitySlugSchema>;

/** Stable platform slug derived from action × resource (`platform:user.read`). */
export function toPlatformCapabilitySlug(
  action: z.output<typeof PermissionActionSchema>,
  resource: z.output<typeof PermissionResourceSchema>
): CapabilitySlug {
  const parsed = CapabilitySlugSchema.safeParse(`platform:${resource.toLowerCase()}.${action.toLowerCase()}`);
  if (!parsed.success) {
    return "platform:unknown.read";
  }
  return parsed.data;
}

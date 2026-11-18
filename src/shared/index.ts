// The app's shared contracts (rules/05): zod schemas, their inferred types and pure helpers, grouped by
// bounded context. The ONE public entry point — import from "@/shared", never from a file inside.
// A subset of the reference starter kit's packages/shared, kept at the same paths and verbatim.

export * from "./authorization/permission";
export * from "./contexts/authorization";
export * from "./contexts/claims";
export * from "./contexts/identity";
export * from "./contexts/notifications";
export * from "./contexts/pos";
export * from "./contexts/reporting";
export * from "./contexts/rewards";
export * from "./contexts/tenancy";
export { assertNever } from "./lib/assert-never";
export { type ToDiscoUnion } from "./lib/disco-union";
export {
  type BaseResponse,
  BaseResponseSchema,
  type DataPrimitive,
  type DataValue,
  type EpochMs,
  EpochMsSchema,
  epochMs,
  nowEpochMs,
} from "./schemas/api/common";
export { CanonicalEmailSchema, EMAIL_ADDRESS_MAX_LENGTH, canonicalEmailSchema } from "./schemas/api/email-address";
export * from "./lib/navigation-menu/index";
export * from "./lib/named-list-index";
export * from "./lib/pdf";
export * from "./lib/qr";
export { HttpUrlEnvSchema } from "./runtime/app-env";
// Epoch-millisecond building and the units of time (MS_PER_DAY, MINUTES_PER_HOUR, …), defined once.
export * from "./lib/time";
export {
  isArrayValue,
  isBigIntPrimitive,
  isBooleanPrimitive,
  isFunctionValue,
  isJsonPrimitive,
  isNumberPrimitive,
  isStringPrimitive,
  type JsonPrimitiveMember,
  type RuntimeValue,
} from "./lib/runtime-narrowing";
export { formatMessage, type MessageValue, type MessageValues } from "./lib/i18n/message-format";
export {
  catalogIssues,
  catalogMessages,
  MessageCatalogSchema,
  type MessageCatalog,
  type MessageCatalogEntry,
} from "./lib/i18n/message-catalog";
export * from "./lib/image-resize/index";
// The UI kit's component logic (Gantt, event calendar, filters, data table, data grid, kanban, file type) lives
// in src/ui-kit-logic (@/ui-kit-logic), not here: a bundler keeps every module this barrel reaches, so every
// screen that imports anything from @/shared would otherwise carry it (and date-fns) whether it draws one or not.
export * from "./lib/entity-avatar-tone";
export * from "./lib/image-sources";

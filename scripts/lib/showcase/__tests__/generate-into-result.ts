// What generate-into.ts prints: how many modules it wrote, and what the check finds stale afterwards.

import { z } from "zod";

export const GeneratedIntoSchema = z.object({
  count: z.number().int(),
  /** Stale against the catalog it wrote: none. */
  staleForCatalog: z.array(z.string()),
  /** Stale against the button alone: the other components' modules. */
  staleForButton: z.array(z.string()),
});

export type GeneratedInto = z.output<typeof GeneratedIntoSchema>;

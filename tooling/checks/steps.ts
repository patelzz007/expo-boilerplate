// A CI step (check-plan.ts) and how the hooks and `pnpm ci:local` turn steps into the dashboard's checks. The same
// file in every repository that has the dashboard; only check-plan.ts differs.
import type { LiveCheck } from "./terminal-progress/run-checks.ts";

/** One step of CI, as `pnpm ci:local` and the hooks run it. */
export interface Step {
  readonly id: string;
  readonly label: string;
  /** The package script it runs. */
  readonly script: string;
  /** The suites' task, for a step the dashboard follows package by package (run-suites/). */
  readonly task?: string;
  /** A fixed note beside the label, for a step without suites. */
  readonly note?: string;
  /** Whether it needs a browser, a device or a running app: `ci:local --skip-e2e` leaves it out. */
  readonly e2e?: boolean;
}

/** The steps with these ids, in the plan's order. */
export function stepsWithIds(steps: readonly Step[], ids: readonly string[]): readonly Step[] {
  return steps.filter((step) => ids.includes(step.id));
}

/** The steps as the dashboard runs them: each its package script, through pnpm. */
export function liveChecks(steps: readonly Step[]): readonly LiveCheck[] {
  return steps.map((step) => ({
    id: step.id,
    label: step.label,
    command: "pnpm",
    args: [step.script],
    ...(step.task === undefined ? {} : { task: step.task }),
    ...(step.note === undefined ? {} : { note: step.note }),
  }));
}

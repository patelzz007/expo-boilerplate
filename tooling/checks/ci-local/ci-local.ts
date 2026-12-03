// The pieces of `pnpm ci:local` (cli.ts): its options, the steps they choose, and what the working tree holds. Pure,
// apart from the git reader it is handed.
import { parseCommits, parseNumstat, type ChangeSummary, type GitReader } from "../terminal-progress/change-summary.ts";
import { formatCount, plural } from "../terminal-progress/text.ts";
import type { Step } from "../steps.ts";

export interface CiLocalOptions {
  /** Only the steps with these ids. */
  readonly only: readonly string[] | undefined;
  /** Leaves out the steps that need a browser, a device or a running app. */
  readonly skipE2e: boolean;
  /** Only those steps. */
  readonly e2eOnly: boolean;
}

export const CI_LOCAL_USAGE = [
  "usage: pnpm ci:local [--only <id,id>] [--skip-e2e | --e2e-only]",
  "  --only       only these steps (ids: see tooling/checks/check-plan.ts)",
  "  --skip-e2e   everything except the end-to-end steps",
  "  --e2e-only   only the end-to-end steps",
].join("\n");

const KNOWN_FLAGS = new Set(["--only", "--skip-e2e", "--e2e-only"]);

/** The steps `ci:local` will run, or why it won't run any. */
export type StepChoice =
  | { readonly kind: "steps"; readonly steps: readonly Step[] }
  | { readonly kind: "error"; readonly message: string };

function refused(message: string): StepChoice {
  return { kind: "error", message };
}

/** The options its arguments ask for, or the refusal for arguments it doesn't understand. */
function parseCiLocalArgs(argv: readonly string[]): CiLocalOptions | StepChoice {
  const onlyIndex = argv.indexOf("--only");
  const onlyValue = onlyIndex === -1 ? undefined : argv.at(onlyIndex + 1);
  const unknown = argv.filter(
    (argument, index) => !KNOWN_FLAGS.has(argument) && !(onlyIndex !== -1 && index === onlyIndex + 1)
  );
  if (unknown.length > 0) {
    return refused(`ci:local: unknown argument ${unknown.join(" ")}`);
  }
  if (onlyIndex !== -1 && (onlyValue === undefined || onlyValue.startsWith("--"))) {
    return refused("ci:local: --only needs a comma-separated list of step ids");
  }
  const skipE2e = argv.includes("--skip-e2e");
  const e2eOnly = argv.includes("--e2e-only");
  if (skipE2e && e2eOnly) {
    return refused("ci:local: --skip-e2e and --e2e-only can't both be given");
  }
  return { only: onlyValue?.split(",").filter((id) => id.length > 0), skipE2e, e2eOnly };
}

/** The steps the arguments choose, in the plan's order, or why there are none to run. */
export function chooseSteps(steps: readonly Step[], argv: readonly string[]): StepChoice {
  const options = parseCiLocalArgs(argv);
  if ("kind" in options) {
    return options;
  }
  const { only, skipE2e, e2eOnly } = options;
  const unknown = (only ?? []).filter((id) => !steps.some((step) => step.id === id));
  if (unknown.length > 0) {
    return refused(`ci:local: no step ${unknown.join(", ")} (steps: ${steps.map((step) => step.id).join(", ")})`);
  }
  return {
    kind: "steps",
    steps: steps.filter(
      (step) =>
        (only === undefined || only.includes(step.id)) &&
        !(skipE2e && step.e2e === true) &&
        !(e2eOnly && step.e2e !== true)
    ),
  };
}

/** What `ci:local` is checking: the branch, its last commit, and the changes not yet committed. */
export function describeWorkingTree(git: GitReader): ChangeSummary {
  const files = parseNumstat(git(["diff", "HEAD", "--numstat"]));
  const commits = parseCommits(git(["log", "--max-count=1", "--format=%h%x09%s"]));
  const untracked = git(["ls-files", "--others", "--exclude-standard"])
    .split("\n")
    .filter((line) => line.trim().length > 0).length;
  const branch = git(["branch", "--show-current"]).trim();
  const added = files.reduce((sum, file) => sum + (file.added ?? 0), 0);
  const removed = files.reduce((sum, file) => sum + (file.removed ?? 0), 0);
  const parts = [
    branch === "" ? "detached HEAD" : branch,
    ...commits.map((commit) => `at ${commit.hash}`),
    files.length === 0
      ? "no uncommitted changes"
      : `${plural(files.length, "changed file")} · +${formatCount(added)} −${formatCount(removed)}`,
    ...(untracked === 0 ? [] : [`${formatCount(untracked)} untracked`]),
  ];
  return { headline: parts.join(" · "), commits, files };
}

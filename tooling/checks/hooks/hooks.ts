// The pieces of the git hooks (pre-push.ts, pre-commit.ts beside this). Pure.

/** The object id git writes for a ref that is being deleted. */
const ZERO_OBJECT_ID = /^0+$/u;

/**
 * Whether a push only deletes remote refs (nothing new to check). git hands the pre-push hook one line per ref on
 * stdin: `<local ref> <local oid> <remote ref> <remote oid>`; a deletion has an all-zero local oid. No lines: nothing
 * is pushed.
 */
export function pushesNothingNew(stdin: string): boolean {
  return stdin
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .every((line) => ZERO_OBJECT_ID.test(line.split(/\s+/u).at(1) ?? ""));
}

/** `git diff --name-only` output, as what the pre-commit hook is about to check. */
export function stagedFilesNote(nameOnlyOutput: string): string {
  const count = nameOnlyOutput.split("\n").filter((line) => line.trim().length > 0).length;
  return `${new Intl.NumberFormat("en-US").format(count)} staged file${count === 1 ? "" : "s"}`;
}

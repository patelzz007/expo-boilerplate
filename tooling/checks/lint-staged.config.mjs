// The pre-commit hook's config (tooling/checks/hooks/pre-commit.ts runs lint-staged with it, from the repository
// root): format and lint the staged code, the files `pnpm format` and `pnpm lint` cover. Typecheck and the unit tests
// run on pre-push; everything runs in CI. The hook stops the commit on a lint error; the formatting it applies is
// staged with the commit.
export default {
  "*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}": ["oxfmt --no-error-on-unmatched-pattern", "oxlint"],
};

// ============================================
// scripts/generate-showcase.ts — `pnpm run showcase:generate` / `pnpm run showcase:check`
// ============================================
// Writes the showcase's generated modules (src/features/showcase/generated), or (--check) fails when the
// committed ones are out of date. The app's layout and catalog are in scripts/lib/showcase-app.ts; the
// generator is scripts/lib/showcase. Run from the app's root, as every script here is.

/// <reference types="node" />
// Runs on Node, never in the app bundle.

import { catalogGaps, checkShowcase, writeShowcase } from "./lib/showcase";
import { NOT_SHOWN, SHOWCASE_COMPONENTS, showcaseLayoutAt } from "./lib/showcase-app";

async function main(): Promise<void> {
  const layout = showcaseLayoutAt(process.cwd());
  const gaps = catalogGaps(layout, SHOWCASE_COMPONENTS, NOT_SHOWN);
  if (gaps.length > 0) {
    process.stderr.write(
      `The showcase catalog (src/features/showcase/showcase-catalog.ts) is incomplete:\n${gaps.join("\n")}\n`
    );
    process.exitCode = 1;
    return;
  }
  if (process.argv.includes("--check")) {
    const stale = await checkShowcase(layout, SHOWCASE_COMPONENTS);
    if (stale.length > 0) {
      process.stderr.write(
        `The showcase's generated modules are out of date (${stale.join(", ")}). Run: pnpm run showcase:generate\n`
      );
      process.exitCode = 1;
    }
    return;
  }
  const count = await writeShowcase(layout, SHOWCASE_COMPONENTS);
  process.stdout.write(`mobile showcase: ${String(count)} generated modules\n`);
}

void main();

// The generator's end-to-end run for its test, on Node itself (TypeScript's native API, which the API
// extraction starts, cannot run compiled under Jest): writes the test catalog into the folder named by the
// first argument, checks it, and prints the result as JSON (generate-into-result.ts).
//
//   tsx scripts/lib/showcase/__tests__/generate-into.ts <folder>

/// <reference types="node" />

import path from "node:path";
import { pathToFileURL } from "node:url";

import { checkShowcase, writeShowcase } from "../index";
import type { ShowcaseAppLayout } from "../layout";
import { BUTTON, CATALOG, LAYOUT } from "./fixtures";
import type { GeneratedInto } from "./generate-into-result";

async function main(): Promise<void> {
  const [folder] = process.argv.slice(2);
  if (folder === undefined) {
    throw new Error("generate-into: name the folder to write into");
  }
  const { appRoot, ...rest } = LAYOUT;
  const layout: ShowcaseAppLayout = {
    ...rest,
    appUrl: pathToFileURL(`${appRoot}/`),
    generatedDir: path.relative(appRoot, folder),
  };
  const count = await writeShowcase(layout, CATALOG);
  const result: GeneratedInto = {
    count,
    staleForCatalog: await checkShowcase(layout, CATALOG),
    staleForButton: await checkShowcase(layout, [BUTTON]),
  };
  process.stdout.write(JSON.stringify(result));
}

void main();

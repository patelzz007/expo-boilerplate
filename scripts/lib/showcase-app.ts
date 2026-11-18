// ============================================
// scripts/lib/showcase-app.ts — what this app hands the showcase generator
// ============================================
// Its folders, its kit (src/ui, imported as `@/ui/`), its conventions and its catalog: the generator
// (scripts/lib/showcase, the starter kit's @workspace/tooling/mobile-showcase) never imports the app.
// Paths are relative to the app's root, the working folder every script runs from.

/// <reference types="node" />

import { pathToFileURL } from "node:url";

import { anchorOf } from "../../src/features/showcase/showcase-anchor";
import {
  NOT_SHOWN_MODULES,
  SHOWCASE_CATALOG_ORDER,
  type NotShownModule,
  type ShowcaseCatalogItem,
} from "../../src/features/showcase/showcase-catalog";
import { API_FENCE, EXAMPLE_FENCE } from "../../src/features/showcase/showcase-fences";
import type { ShowcaseAppLayout, ShowcaseCatalogComponent } from "./showcase";

/** This app's showcase layout, rooted at `appRoot` (the working folder). */
export function showcaseLayoutAt(appRoot: string): ShowcaseAppLayout {
  return {
    appUrl: pathToFileURL(`${appRoot}/`),
    examplesDir: "src/features/showcase/examples",
    generatedDir: "src/features/showcase/generated",
    kitDir: "src/ui",
    kitAlias: "@/ui/",
    tsconfig: "tsconfig.json",
    anchorOf,
    fences: { api: API_FENCE, example: EXAMPLE_FENCE },
  };
}

/** The catalog, in the order the showcase lists it. */
export const SHOWCASE_COMPONENTS: readonly ShowcaseCatalogComponent[] = SHOWCASE_CATALOG_ORDER.map(
  ({ entry }: ShowcaseCatalogItem): ShowcaseCatalogComponent => entry
);

/** The kit modules the showcase leaves out on purpose. */
export const NOT_SHOWN: readonly string[] = NOT_SHOWN_MODULES.map(({ module }: NotShownModule): string => module);

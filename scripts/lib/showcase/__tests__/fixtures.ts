// The generator's test layout and catalog: this app's folders, and a few components whose API covers what the
// extractor reads. Shared by the test and by generate-into.ts, which runs the generator on Node itself.

import type { ShowcaseCatalogComponent, ShowcaseLayout } from "../layout";

/** This app (the working folder, as for every script): its examples and its kit, read from disk (the generator never imports the app). */
export const APP_ROOT = process.cwd();

/** A plain anchor: lowercase words joined by hyphens. */
export const anchorOf = (label: string): string =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");

export const LAYOUT: ShowcaseLayout = {
  appRoot: APP_ROOT,
  examplesDir: "src/features/showcase/examples",
  generatedDir: "src/features/showcase/generated",
  kitDir: "src/ui",
  kitAlias: "@/ui/",
  tsconfig: "tsconfig.json",
  anchorOf,
  fences: { api: "showcase-api", example: "showcase-example" },
};

export const BUTTON: ShowcaseCatalogComponent = {
  slug: "button",
  name: "Button",
  modules: ["button", "icon-button", "text-link"],
};

/**
 * Components whose API covers what the extractor reads: components with cva and destructured defaults, hooks, helper
 * functions, contexts and variants left out, a `lib/` module, and a name the screen is not named after.
 */
export const CATALOG: readonly ShowcaseCatalogComponent[] = [
  BUTTON,
  { slug: "code-block", name: "CodeBlock", modules: ["code-block"] },
  { slug: "data-grid", name: "DataGrid", modules: ["data-grid", "data-grid-parts"] },
  { slug: "file-upload", name: "useFileUpload", modules: ["lib/use-file-upload"] },
  { slug: "message-scroller", name: "", modules: ["message-scroller"] },
];

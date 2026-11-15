/// <reference types="node" />
// Runs on Node (it reads the app's source files), never in the app bundle.
//
// The phone sets its text in the mobile type scale only (src/tokens/mobile-typography.ts, ADR 079):
// `text-display`, `text-h1` … `text-overline`, each a size and a line height from the mobile visual spec.
// Tailwind's generic steps (`text-sm`, `text-lg`, …) and the web's chrome sizes (`text-badge-sm`, …) are
// off that scale: some are a point or two away from a role (`text-lg` is 18 pt, between two roles), and
// tokens.css does not define the web's chrome sizes at all. Jest compiles no styles, so no component
// test can notice either.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/** The phone's source (Jest runs from the repository root). Tests are skipped: they may name any class. */
const SOURCE_ROOT = join(process.cwd(), "src");

/** Tailwind's own text sizes and the web's chrome sizes: none of them is a mobile type role. */
const OFF_SCALE_SIZES = [
  "xs",
  "sm",
  "base",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "4xl",
  "5xl",
  "6xl",
  "7xl",
  "8xl",
  "9xl",
  "sidebar-caption",
  "sidebar-section",
  "badge-xs",
  "badge-sm",
  "kbd",
  "micro",
  "chip",
  "toast-countdown",
  "calendar-caption",
];

/** A class token: never the middle of another class (`text-xs-wide`) or a colour (`text-foreground`). */
const OFF_SCALE_CLASS = new RegExp(`(?<![\\w-])text-(?<size>${OFF_SCALE_SIZES.join("|")})(?![\\w-])`, "gu");

/** Line and block comments, so a comment that names an old class is not a use. */
const COMMENTS = /\/\*[\s\S]*?\*\/|(?<!:)\/\/.*$/gmu;

/** The off-scale text-size classes a source file uses (comments ignored). */
function offScaleTextSizes(source: string): string[] {
  return [...source.replace(COMMENTS, "").matchAll(OFF_SCALE_CLASS)].map((match) => `text-${match.groups?.size ?? ""}`);
}

/** Every .ts / .tsx file under `directory`, outside test folders and the token source (which names the web's sizes). */
function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) {
      return name === "__tests__" || path === join(SOURCE_ROOT, "tokens") ? [] : sourceFiles(path);
    }
    return /\.(?:ts|tsx)$/u.test(name) ? [path] : [];
  });
}

describe("offScaleTextSizes", () => {
  it("flags Tailwind's own sizes and the web's chrome sizes, and accepts the mobile type roles", () => {
    expect(offScaleTextSizes('className="font-sans text-sm text-foreground"')).toStrictEqual(["text-sm"]);
    expect(
      offScaleTextSizes("cva(\"text-lg\", { size: { md: `text-2xl ${x}`, sm: 'active:text-xs' } })")
    ).toStrictEqual(["text-lg", "text-2xl", "text-xs"]);
    expect(offScaleTextSizes('className="text-badge-sm"')).toStrictEqual(["text-badge-sm"]);
    expect(
      offScaleTextSizes(
        'className="text-h1 text-body text-body-lg text-caption text-overline text-nav text-button text-label"'
      )
    ).toStrictEqual([]);
  });

  it("never mistakes a colour or another class for a size", () => {
    expect(
      offScaleTextSizes('className="text-foreground text-muted-foreground text-tab-bar-icon text-xs-wide"')
    ).toStrictEqual([]);
  });

  it("ignores a comment that names one", () => {
    expect(offScaleTextSizes("// was `text-sm` before the type scale\nconst x = 1;")).toStrictEqual([]);
    expect(offScaleTextSizes("/* `text-lg` */ const y = 2;")).toStrictEqual([]);
  });
});

describe("the phone's source", () => {
  it("sets its text in the mobile type scale only", () => {
    const uses = sourceFiles(SOURCE_ROOT).flatMap((file) =>
      offScaleTextSizes(readFileSync(file, "utf8")).map((use) => `${relative(SOURCE_ROOT, file)}: ${use}`)
    );
    expect(uses).toStrictEqual([]);
  });
});

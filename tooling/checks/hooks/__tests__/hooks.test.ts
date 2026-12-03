import { describe, expect, it } from "vitest";

import { pushesNothingNew, stagedFilesNote } from "../hooks.ts";

const ZERO = "0".repeat(40);
const SHA = "a".repeat(40);

describe("pushesNothingNew", () => {
  it("is true when every ref is a deletion, or nothing is pushed", () => {
    expect(pushesNothingNew(`(delete) ${ZERO} refs/heads/old ${SHA}\n`)).toBe(true);
    expect(pushesNothingNew("\n")).toBe(true);
  });

  it("is false when anything new goes out", () => {
    expect(
      pushesNothingNew(`refs/heads/main ${SHA} refs/heads/main ${ZERO}\n(delete) ${ZERO} refs/heads/old ${SHA}`)
    ).toBe(false);
    expect(pushesNothingNew("garbage")).toBe(false);
  });
});

describe("stagedFilesNote", () => {
  it("counts the staged files", () => {
    expect(stagedFilesNote("a.ts\nb.ts\n\n")).toBe("2 staged files");
    expect(stagedFilesNote("a.ts")).toBe("1 staged file");
    expect(stagedFilesNote("")).toBe("0 staged files");
  });
});

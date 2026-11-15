import { readBuildIdentity } from "../build-identity-device";

describe("readBuildIdentity", () => {
  it("is a development build with no running update and no install time (Jest runs as a debug build)", async () => {
    const identity = readBuildIdentity();
    expect(identity).toMatchObject({ kind: "development", runningUpdateCreatedAt: null, isEmbeddedLaunch: true });
    await expect(identity.readInstalledAt()).resolves.toBeNull();
  });
});

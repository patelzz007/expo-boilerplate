import { APP_NAME_MAX_LENGTH, DEFAULT_IDENTITY, parseAppConfigEnv } from "../app-config-env";

describe("the build's configuration", () => {
  it("keeps app.json's identity when nothing is set, with the LAN permission off", () => {
    expect(parseAppConfigEnv({})).toStrictEqual({
      MOBILE_APP_NAME: DEFAULT_IDENTITY.name,
      MOBILE_APP_SLUG: DEFAULT_IDENTITY.slug,
      MOBILE_BUNDLE_ID: DEFAULT_IDENTITY.bundleId,
      MOBILE_SCHEME: DEFAULT_IDENTITY.scheme,
      EXPO_PUBLIC_ALLOW_LAN_HTTP_API: false,
    });
  });

  it("takes a product's own identity, and a variable left empty as not set", () => {
    expect(
      parseAppConfigEnv({
        MOBILE_APP_NAME: " Rewards ",
        MOBILE_APP_SLUG: "",
        MOBILE_BUNDLE_ID: "com.acme.rewards",
        EXPO_PUBLIC_ALLOW_LAN_HTTP_API: "true",
      })
    ).toMatchObject({
      MOBILE_APP_NAME: "Rewards",
      MOBILE_APP_SLUG: DEFAULT_IDENTITY.slug,
      MOBILE_BUNDLE_ID: "com.acme.rewards",
      EXPO_PUBLIC_ALLOW_LAN_HTTP_API: true,
    });
  });

  it("stops the build naming every wrong variable", () => {
    expect(() =>
      parseAppConfigEnv({
        MOBILE_APP_NAME: "x".repeat(APP_NAME_MAX_LENGTH + 1),
        MOBILE_SCHEME: "Rewards App",
        EXPO_PUBLIC_ALLOW_LAN_HTTP_API: "yes",
      })
    ).toThrow(/MOBILE_APP_NAME.*MOBILE_SCHEME.*EXPO_PUBLIC_ALLOW_LAN_HTTP_API/su);
  });
});

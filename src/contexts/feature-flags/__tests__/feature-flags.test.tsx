import { render, renderHook, screen } from "@testing-library/react-native";
import * as React from "react";
import { Text } from "react-native";

import {
  FEATURE_FLAG_DEFAULTS,
  FeatureFlagGate,
  FeatureFlagsProvider,
  MOBILE_FEATURE_FLAGS,
  useEnabledFeatureFlags,
  useFeatureFlag,
  type FeatureFlagValues,
} from "..";

const ANALYTICS_OFF: FeatureFlagValues = { "mobile-analytics": false };

function wrapperFor(flags?: FeatureFlagValues): React.FC<{ readonly children: React.ReactNode }> {
  return function Wrapper({ children }: { readonly children: React.ReactNode }): React.JSX.Element {
    return <FeatureFlagsProvider flags={flags}>{children}</FeatureFlagsProvider>;
  };
}

describe("feature flags (sample data)", () => {
  it("starts with every flag on", async () => {
    expect(FEATURE_FLAG_DEFAULTS).toStrictEqual({ "mobile-analytics": true });
    expect((await renderHook(() => useFeatureFlag("mobile-analytics"), { wrapper: wrapperFor() })).result.current).toBe(
      true
    );
  });

  it("reads the values it is given", async () => {
    expect(
      (await renderHook(() => useFeatureFlag("mobile-analytics"), { wrapper: wrapperFor(ANALYTICS_OFF) })).result
        .current
    ).toBe(false);
    expect(
      (await renderHook(() => useEnabledFeatureFlags(MOBILE_FEATURE_FLAGS), { wrapper: wrapperFor(ANALYTICS_OFF) }))
        .result.current
    ).toEqual([]);
    expect(
      (await renderHook(() => useEnabledFeatureFlags(MOBILE_FEATURE_FLAGS), { wrapper: wrapperFor() })).result.current
    ).toEqual(["mobile-analytics"]);
  });

  it("shows the fallback while a flag is off", async () => {
    await render(
      <FeatureFlagsProvider flags={ANALYTICS_OFF}>
        <FeatureFlagGate flag="mobile-analytics" fallback={<Text>off</Text>}>
          <Text>on</Text>
        </FeatureFlagGate>
      </FeatureFlagsProvider>
    );
    expect(screen.getByText("off")).toBeTruthy();
    expect(screen.queryByText("on")).toBeNull();
  });
});

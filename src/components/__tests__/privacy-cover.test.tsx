import { render, screen } from "@testing-library/react-native";

import { PrivacyCover } from "../privacy-cover";

describe("PrivacyCover", () => {
  it("covers the app only while visible, hidden from screen readers", async () => {
    const { rerender } = await render(<PrivacyCover visible appName="Starter" />);
    expect(screen.getByTestId("privacy-cover", { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.queryByTestId("privacy-cover")).toBeNull();
    await rerender(<PrivacyCover visible={false} appName="Starter" />);
    expect(screen.queryByTestId("privacy-cover", { includeHiddenElements: true })).toBeNull();
  });
});

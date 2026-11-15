import { PERMISSION } from "@/shared";
import { MOBILE_DEMO_ACCOUNTS, type DemoAccount } from "../demo-account-list";

/** A demo login's capabilities, by its label. */
function capabilitiesOf(label: string): DemoAccount["capabilities"] | undefined {
  return MOBILE_DEMO_ACCOUNTS.find((account: DemoAccount): boolean => account.label === label)?.capabilities;
}

describe("MOBILE_DEMO_ACCOUNTS", () => {
  it("gives each demo role its own capabilities, so each sees a different drawer", () => {
    expect(capabilitiesOf("Super Admin")).toStrictEqual([
      PERMISSION.SESSION.LIST,
      PERMISSION.REPORT.READ,
      PERMISSION.REDEMPTION.CREATE,
      PERMISSION.DEVTOOLS.READ,
    ]);
    expect(capabilitiesOf("Admin")).toStrictEqual([
      PERMISSION.SESSION.LIST,
      PERMISSION.REPORT.READ,
      PERMISSION.DEVTOOLS.READ,
    ]);
    expect(capabilitiesOf("Manager")).toStrictEqual([PERMISSION.REPORT.READ, PERMISSION.REDEMPTION.CREATE]);
  });
});

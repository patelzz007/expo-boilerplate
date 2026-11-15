import { IMPLICIT_SELF_GRANTS, PERMISSION, parsePermissionSlug, permissionSatisfies } from "../permission";
import { PermissionActionSchema } from "../../contexts/authorization/schemas/permission-enums";

describe("permission vocabulary", () => {
  it("derives platform capability slugs from resource × action", () => {
    expect(PERMISSION.KANBAN_BOARD.UPDATE).toBe("platform:kanban_board.update");
    expect(PERMISSION.ORDER.DELETE).toBe("platform:order.delete");
    expect(PERMISSION.ADMIN_DASHBOARD.READ).toBe("platform:admin_dashboard.read");
  });

  it("round-trips slugs and fails closed on unknown ones", () => {
    expect(parsePermissionSlug(PERMISSION.REWARD.UPDATE)).toEqual({ action: "UPDATE", resource: "REWARD" });
    expect(parsePermissionSlug("platform:user.delte")).toBeNull();
    expect(parsePermissionSlug("merchant:rewards.read")).toBeNull();
    expect(parsePermissionSlug("USER:DELETE")).toBeNull();
  });

  it("is satisfied only by the same action on the same resource (no catch-all action)", () => {
    expect(permissionSatisfies({ action: "DELETE", resource: "ORDER" }, { action: "DELETE", resource: "ORDER" })).toBe(
      true
    );
    expect(
      permissionSatisfies({ action: "DELETE", resource: "ORDER" }, { action: "DELETE", resource: "PAYMENT" })
    ).toBe(false);
    expect(permissionSatisfies({ action: "UPDATE", resource: "ORDER" }, { action: "READ", resource: "ORDER" })).toBe(
      false
    );
    expect(PermissionActionSchema.safeParse("MANAGE").success).toBe(false);
  });

  it("keeps implicit self grants to read/update of one's own account", () => {
    expect(IMPLICIT_SELF_GRANTS.map((pair) => `${pair.action}:${pair.resource}`).sort()).toEqual([
      "READ:PROFILE",
      "READ:USER",
      "UPDATE:PROFILE",
      "UPDATE:USER",
    ]);
  });
});

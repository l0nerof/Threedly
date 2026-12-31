import { avatarInitials } from "@/src/business/utils/avatar";
import { describe, expect, it } from "../fixtures";

describe("avatarInitials", () => {
  it.each([
    ["demo_creator", "DC"],
    ["anna", "A"],
    ["studio_of_clay", "SO"],
    ["_kit_", "K"],
    ["3d_lab", "3L"],
    ["___", ""],
  ])("turns %s into %j", (username, initials) => {
    expect(avatarInitials(username)).toBe(initials);
  });
});

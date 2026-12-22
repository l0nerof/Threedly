import { cn } from "@/src/shared/utils/cn";
import { describe, expect, it } from "../fixtures";

describe("cn", () => {
  it.each([
    ["inset-shadow-pressed", "inset-shadow-none"],
    ["shadow-glow", "shadow-none"],
    ["shadow-sm", "shadow-glow"],
    ["ease-out", "ease-spring"],
  ])("replaces %s with a later %s", (first, last) => {
    expect(cn(first, last)).toBe(last);
  });
});

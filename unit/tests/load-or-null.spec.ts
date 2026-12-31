import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { redirect } from "next/navigation";
import { describe, expect, it, vi } from "../fixtures";

describe("loadOrNull", () => {
  it("hands over what was loaded", async () => {
    await expect(loadOrNull("models", Promise.resolve([1]))).resolves.toEqual([
      1,
    ]);
  });

  it("does without what cannot be loaded, but says so in the log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("The database is down");

    await expect(
      loadOrNull("models", Promise.reject(error)),
    ).resolves.toBeNull();
    expect(log).toHaveBeenCalledWith("Failed to load models", error);
  });

  it("does not stop a redirect", async () => {
    const load = async () => redirect("/ua/login");

    await expect(loadOrNull("models", load())).rejects.toThrow("NEXT_REDIRECT");
  });
});

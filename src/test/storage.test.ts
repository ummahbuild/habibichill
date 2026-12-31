import { expect, it, vi } from "vitest";
import { appStorage, storageFailed } from "@/lib/storage";
it("keeps unsaved data available and reports storage failure instead of crashing", () => {
  const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
  try {
    expect(() => appStorage.setItem("hc-test", "pending")).not.toThrow();
    expect(appStorage.getItem("hc-test")).toBe("pending");
    expect(storageFailed()).toBe(true);
  } finally { write.mockRestore(); appStorage.removeItem("hc-test"); }
});

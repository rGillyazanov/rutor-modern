// @vitest-environment jsdom
import { it, vi, expect, afterEach } from "vitest";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it("rejects foreign file list paths before making requests", async () => {
  const { fetchFiles } = await import("../components/file-list");
  await expect(
    fetchFiles("//example.org/list", new AbortController().signal),
  ).rejects.toThrow("Invalid list path");
});
it("unmasks the document if Chrome storage becomes unavailable", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const problem = Error("Extension context invalidated");
  vi.stubGlobal("chrome", {
    storage: { local: { get: vi.fn().mockRejectedValue(problem) } },
  });
  document.documentElement.setAttribute("data-rm-loading", "");
  await import("../app");
  await vi.waitFor(() =>
    expect(error).toHaveBeenCalledWith("Rutor Modern", problem),
  );
  expect(document.documentElement.hasAttribute("data-rm-loading")).toBe(false);
});
it("applies the initial theme and times out the loading mask", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("chrome", {
    storage: { local: { get: vi.fn().mockResolvedValue({ theme: "dark" }) } },
  });
  await import("../start");
  await Promise.resolve();
  expect(document.documentElement.hasAttribute("data-rm-night-start")).toBe(
    true,
  );
  await vi.advanceTimersByTimeAsync(1500);
  expect(document.documentElement.hasAttribute("data-rm-loading")).toBe(false);
});

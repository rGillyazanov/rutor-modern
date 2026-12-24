// @vitest-environment jsdom
import { it, vi, expect, afterEach } from "vitest";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it("rejects foreign file list paths before making requests", async () => {
  const { fetchFiles } = await import("@/features/release/api/fetch-files");
  await expect(
    fetchFiles("//example.org/list", new AbortController().signal)
  ).rejects.toThrow("Invalid list path");
});
it("unmasks the document if Chrome storage becomes unavailable", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const problem = Error("Extension context invalidated");
  vi.stubGlobal("chrome", {
    storage: { local: { get: vi.fn().mockRejectedValue(problem) } },
  });
  document.documentElement.setAttribute("data-rm-loading", "");
  await import("@/entries/main");
  await vi.waitFor(() =>
    expect(document.documentElement.hasAttribute("data-rm-loading")).toBe(false)
  );
  expect(error).not.toHaveBeenCalled();
});
it("still reports unexpected startup failures", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const problem = Error("Disk read failed");
  vi.stubGlobal("chrome", {
    storage: { local: { get: vi.fn().mockRejectedValue(problem) } },
  });
  const { RutorExtension } = await import("@/app/rutor-extension");
  await new RutorExtension().start();
  expect(error).toHaveBeenCalledWith("Rutor Modern", problem);
});
it("applies the initial theme and times out the loading mask", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("chrome", {
    storage: { local: { get: vi.fn().mockResolvedValue({ theme: "dark" }) } },
  });
  await import("@/entries/start");
  await Promise.resolve();
  expect(document.documentElement.hasAttribute("data-rm-night-start")).toBe(
    true
  );
  await vi.advanceTimersByTimeAsync(1500);
  expect(document.documentElement.hasAttribute("data-rm-loading")).toBe(false);
});

it("restores the original page immediately when early storage access fails", async () => {
  vi.resetModules();
  vi.stubGlobal("chrome", {
    storage: {
      local: { get: vi.fn().mockRejectedValue(Error("Unavailable")) },
    },
  });
  await import("@/entries/start");
  await Promise.resolve();
  expect(document.documentElement.hasAttribute("data-rm-loading")).toBe(false);
  expect(document.documentElement.hasAttribute("data-rm-night-start")).toBe(
    false
  );
});
it("filters settings, skips redundant updates and reports failed writes", async () => {
  const { PreferenceStore } =
    await import("@/core/preferences/preference-store");
  const store = new PreferenceStore();
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const subscribe = vi.fn(),
    render = vi.fn();
  vi.stubGlobal("chrome", {
    runtime: { id: "test" },
    storage: {
      local: {
        get: async () => ({
          theme: "invalid",
          uiMode: "invalid",
          accent: "red",
          view: "unknown",
          enabled: "false",
          sidebar: false,
        }),
        set: vi.fn().mockRejectedValue(Error("Invalidated")),
      },
      onChanged: { addListener: subscribe },
    },
  });
  await store.load();
  expect(store.current).toMatchObject({
    theme: "light",
    uiMode: "shadcn",
    sidebar: false,
    view: "list",
    enabled: true,
  });
  store.watch(render);
  const change = subscribe.mock.calls[0][0];
  change({ theme: { newValue: "dark" } }, "sync");
  change({ other: { newValue: true }, sidebar: { newValue: false } }, "local");
  expect(render).not.toHaveBeenCalled();
  change({ theme: { newValue: "dark" } }, "local");
  expect(store.current.theme).toBe("dark");
  change({ theme: {} }, "local");
  expect(store.current.theme).toBe("light");
  expect(render).toHaveBeenCalledTimes(2);
  await store.save({ theme: "dark" });
  expect(warn).toHaveBeenCalledOnce();
});
it("keeps stale tabs usable without reloading drafts or retrying invalidated storage", async () => {
  const { PreferenceStore } =
    await import("@/core/preferences/preference-store");
  const store = new PreferenceStore();
  const set = vi
    .fn()
    .mockRejectedValue(Error("Extension context invalidated."));
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("chrome", {
    runtime: { id: "test" },
    storage: { local: { set }, onChanged: { addListener: vi.fn() } },
  });
  const update = vi.fn();
  store.watch(update);
  expect(store.temporary).toBe(false);
  await store.save({ theme: "dark" });
  await store.save({ sidebar: false });
  expect(store.temporary).toBe(true);
  expect(store.current).toMatchObject({ theme: "dark", sidebar: false });
  expect(set).toHaveBeenCalledOnce();
  expect(update).toHaveBeenCalledTimes(2);
  expect(warn).not.toHaveBeenCalled();
  vi.stubGlobal("chrome", {
    runtime: { id: undefined },
    storage: { local: { set } },
  });
  const orphan = new PreferenceStore();
  await orphan.save({ accent: "blue" });
  expect(orphan.temporary).toBe(true);
  expect(orphan.current.accent).toBe("blue");
  expect(set).toHaveBeenCalledOnce();
});

it("yields while parsing long tables, also on Chrome without scheduler.yield", async () => {
  const { collectPage: collect } =
    await import("@/core/site/services/collect-page");
  const { yieldToBrowser } = await import("@/shared/lib/yield-to-browser");
  const pause = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("scheduler", { yield: pause });
  const clock = vi
    .spyOn(performance, "now")
    .mockReturnValueOnce(0)
    .mockReturnValue(50);
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content"><div id="index"><table><tr><td>12 дек 25</td><td><a href="/torrent/1">Кино</a><a href="/download/1"></a></td><td>1 GB</td><td>1</td></tr></table></div></div></div>';
  const page = await collect();
  expect(page.groups[0].rows[0].name).toBe("Кино");
  expect(pause).toHaveBeenCalledOnce();
  clock.mockRestore();
  vi.stubGlobal("scheduler", undefined);
  await yieldToBrowser();
  expect(pause).toHaveBeenCalledOnce();
});

it("restores the site when the extension cannot mount its shadow root", async () => {
  vi.resetModules();
  const problem = Error("Cannot create shadow root");
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(Element.prototype, "attachShadow").mockImplementationOnce(() => {
    throw problem;
  });
  vi.stubGlobal("chrome", {
    storage: {
      local: { get: async () => ({ enabled: true }) },
      onChanged: { addListener: vi.fn() },
    },
  });
  document.body.innerHTML =
    '<div id="menu"><a href="/top">Топ</a></div><div id="ws"><div id="content">Страница</div></div>';
  document.documentElement.setAttribute("data-rm-loading", "");
  await import("@/entries/main");
  await vi.waitFor(() =>
    expect(error).toHaveBeenCalledWith("Rutor Modern", problem)
  );
  expect(document.documentElement.hasAttribute("data-rm-loading")).toBe(false);
  expect(document.querySelector("#rm-root")).toBeNull();
  expect(document.querySelector("#content").textContent).toBe("Страница");
  expect(document.querySelector("meta[name=viewport]")).toBeNull();
});

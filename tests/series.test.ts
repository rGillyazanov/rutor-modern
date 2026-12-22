import { afterEach, it, expect, vi } from "vitest";
import { readEpisode } from "@/core/series/read-episode";
import { EpisodeMonitor } from "@/core/series/episode-monitor";
import { parseSubscription } from "@/core/series/parse-subscription";

afterEach(() => {
  vi.unstubAllGlobals();
});

it.each([
  ["Ноктюрн [01x01-09 из 10]", 1, 9],
  ["Фильм [01-02х01-18 из 20]", 2, 18],
  ["Квест [01-42 из 65]", 1, 42],
  ["Тест [S03]", 3, 0],
  ["Тест S02E03-E04", 2, 4],
  ["Тест (2 сезон: 1-3 серии)", 2, 3],
])("reads episode progress in %s", (name, season, episode) => {
  expect(readEpisode(name)).toMatchObject({ season, episode });
});

it("checks followed series hourly, skips duplicates and opens only a numeric release", async () => {
  const installed = vi.fn(),
    startup = vi.fn(),
    tick = vi.fn(),
    click = vi.fn(),
    create = vi.fn(),
    open = vi.fn(),
    notify = vi.fn();
  const data: Record<string, unknown> = { releaseChecked: Date.now() };
  const get = vi.fn(async () => ({ ...data }));
  const set = vi.fn(async (patch) => {
    Object.assign(data, patch);
  });
  const request = vi.fn(async (url: string) => {
    if (url.endsWith("seriali"))
      return new Response(
        '<a href="/torrent/224/test">Имя [01x01-05 из 08]</a>'
      );
    if (url.endsWith("anime")) throw Error("offline");
    if (url.endsWith("222"))
      return new Response("<title>rutor.info :: Имя [01x01-04 из 08]</title>");
    return new Response("", { status: 404 });
  });
  vi.stubGlobal("fetch", request);
  vi.stubGlobal("chrome", {
    runtime: {
      getManifest: () => ({ version: "1.1" }),
      onMessage: { addListener: vi.fn() },
      onInstalled: { addListener: installed },
      onStartup: { addListener: startup },
    },
    alarms: {
      get: vi.fn().mockResolvedValueOnce(null).mockResolvedValue({}),
      create,
      onAlarm: { addListener: tick },
    },
    storage: { local: { get, set } },
    tabs: { create: open },
    notifications: { create: notify, onClicked: { addListener: click } },
  });
  await import("@/entries/worker");
  await installed.mock.calls[0][0]();
  await startup.mock.calls[0][0]();
  expect(create).toHaveBeenCalledExactlyOnceWith("rutor-series", {
    periodInMinutes: 60,
  });
  const run = () => tick.mock.calls[0][0]({ name: "rutor-series" });
  await run();
  expect(request).not.toHaveBeenCalled();
  data["series:222"] = { id: "222", title: "Имя [01x01-03 из 08]" };
  data["series:bad"] = { id: "../bad", title: "Имя [S01]" };
  await Promise.all([run(), run()]);
  expect(notify).toHaveBeenCalledExactlyOnceWith(
    "episode:224",
    expect.objectContaining({ message: "Сезон 1 · Серия 5" })
  );
  await run();
  expect(notify).toHaveBeenCalledOnce();
  click.mock.calls[0][0]("episode:224");
  click.mock.calls[0][0]("episode://example.org");
  expect(open).toHaveBeenCalledExactlyOnceWith({
    url: "https://rutor.info/torrent/224",
  });
  click.mock.calls[0][0]("release:1.10");
  expect(open).toHaveBeenLastCalledWith({
    url: "https://github.com/rGillyazanov/rutor-modern/releases/download/v1.10/Rutor-Modern.zip",
  });
  expect(parseSubscription(data["series:222"])?.latest).toBe("224");
});

it("leaves a cancelled subscription removed during the network check", async () => {
  const item = { id: "10", title: "Тест [S01]" };
  const notify = vi.fn();
  vi.stubGlobal("chrome", {
    storage: {
      local: {
        get: vi
          .fn()
          .mockResolvedValueOnce({ "series:10": item })
          .mockResolvedValue({}),
      },
    },
    notifications: { create: notify },
  });
  vi.stubGlobal(
    "fetch",
    async () => new Response("<title>Rutor :: Тест [S02]</title>")
  );
  await new EpisodeMonitor().check();
  expect(notify).not.toHaveBeenCalled();
});

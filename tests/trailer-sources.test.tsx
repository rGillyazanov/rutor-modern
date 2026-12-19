// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
import { kinopoiskId } from "@/core/trailers/kinopoisk-id";
import { trailerCatalog } from "@/core/trailers/trailer-catalog";
import { findYoutubeTrailer } from "@/core/trailers/find-youtube-trailer";
import { findRussianTrailer } from "@/core/trailers/find-russian-trailer";
import { loadStream } from "@/core/trailers/load-stream";
import type { TrailerRequest } from "@/core/trailers/types/trailer-request.types";
import { resolveTrailer } from "@/features/release/components/Trailer/resolve-trailer";
import { KinopoiskPlayer } from "@/features/release/components/Trailer/KinopoiskPlayer";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each([
  ['<a href="https://kinopoisk.ru/film/film/7029820">', "7029820"],
  ['<a href="https://www.kinopoisk.ru/level/1/film/9168580/">', "9168580"],
  ['<a href="https://www.kinopoisk.ru/series/9168580/">', "9168580"],
  ['<img src="https://rating.kinopoisk.ru/7029820.gif">', "7029820"],
  ['<a href="https://kinopoisk.ru.evil.org/film/1/">', undefined],
  ['<a href="https://www.kinopoisk.ru/name/7029820/">', undefined],
])("reads only film and series IDs from %s", (markup, id) => {
  const div = document.createElement("div");
  div.innerHTML = markup;
  expect(kinopoiskId(div)).toBe(id);
});

const clips = [
  "Трейлер (русские субтитры)",
  "Трейлер",
  "Тизер (дублированный)",
  "Трейлер (русский язык)",
  "Трейлер (дублированный, сезон 2)",
  "Трейлер (русский язык, сезон 1)",
]
  .map(
    (caption, i) =>
      '<a href="/film/301/video/' + (i + 10) + '/">' + caption + "</a>"
  )
  .join("");
it("prefers dubbing or the right season and rejects unrelated clips", () => {
  expect(findRussianTrailer(clips, "301", 2)).toBe("14");
  expect(findRussianTrailer(clips, "301", 1)).toBe("15");
  expect(findRussianTrailer(clips, "1")).toBeNull();
});
const youtube = (titles: string[]) => {
  const entries = titles.map((text, i) => ({
    videoRenderer: { title: { runs: [{ text }] }, videoId: "FVI84Dfx2-" + i },
  }));
  const section = { itemSectionRenderer: { contents: [{}, ...entries] } };
  const data = {
    contents: {
      twoColumnSearchResultsRenderer: {
        primaryContents: { sectionListRenderer: { contents: [section] } },
      },
    },
  };
  return "var ytInitialData = " + JSON.stringify(data) + ";</script>";
};
const search = youtube([
  "Скрудж (2026) официальный трейлер",
  "Фьорд русский трейлер 2024",
  "Фьорд русский трейлер 2026 обзор",
  "Фьорд — Русский трейлер (Дубляж, 2026)",
]);
it("requires a matching title and year on YouTube", () => {
  expect(findYoutubeTrailer(search, "Фьорд", "2026")).toBe("FVI84Dfx2-3");
  expect(findYoutubeTrailer(search, "Фьорд", "2022")).toBeNull();
  expect(findYoutubeTrailer("captcha", "Фьорд", "2026")).toBeNull();
});
it("restricts catalog requests to the extension's top-level release tabs", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response(clips))
    .mockResolvedValueOnce(new Response(search))
    .mockRejectedValueOnce(Error("offline"))
    .mockResolvedValueOnce(new Response("", { status: 500 }));
  vi.stubGlobal("fetch", fetcher);
  vi.stubGlobal("chrome", { runtime: { id: "local" } });
  const sender = {
    id: "local",
    tab: {} as chrome.tabs.Tab,
    frameId: 0,
    url: "https://rutor.info/torrent/123/example",
  };
  const kp = { type: "kp-trailer", film: "301", season: 2 } as const;
  const run = (msg: TrailerRequest) =>
    new Promise((resolve) =>
      expect(trailerCatalog.handle(msg, sender, resolve)).toBe(true)
    );
  expect(
    trailerCatalog.handle(kp, { ...sender, frameId: 1 }, vi.fn())
  ).toBeUndefined();
  expect(await run({ ...kp, film: "1/../2" })).toBeNull();
  expect(
    await run({ type: "youtube-trailer", title: "", year: "2024" })
  ).toBeNull();
  expect(fetcher).not.toHaveBeenCalled();
  expect(await run(kp)).toBe("14");
  expect(
    await run({ type: "youtube-trailer", title: "Фьорд", year: "2026" })
  ).toBe("FVI84Dfx2-3");
  expect(fetcher.mock.calls[1][1].credentials).toBe("omit");
  expect(await run(kp)).toBeNull();
  expect(await run(kp)).toBeNull();
});

it("resolves Kinopoisk, Cinemeta then YouTube and tolerates a stale worker", async () => {
  const sendMessage = vi
    .fn()
    .mockResolvedValueOnce("14")
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce("FVI84Dfx2-3")
    .mockRejectedValueOnce(Error("invalidated"));
  vi.stubGlobal("chrome", {
    runtime: {
      sendMessage,
      getURL: (file: string) => "chrome-extension://id/" + file,
    },
  });
  const query = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        meta: { trailers: [{ source: "FVI84Dfx2-I", type: "Trailer" }] },
      })
    )
    .mockRejectedValueOnce(Error("offline"));
  vi.stubGlobal("fetch", query);
  const signal = new AbortController().signal;
  const movie = {
    kind: "movie",
    name: "Fjord",
    localized: "Фьорд",
    year: "2026",
    kinopoisk: "301",
    imdb: "tt1234567",
  } as const;
  expect(await resolveTrailer(movie, signal)).toMatchObject({
    provider: "Кинопоиск",
    src: "chrome-extension://id/player.html#301/14",
  });
  expect(query).not.toHaveBeenCalled();
  expect(await resolveTrailer(movie, signal)).toMatchObject({
    provider: "Cinemeta",
  });
  expect(await resolveTrailer(movie, signal, 1)).toMatchObject({
    provider: "YouTube",
  });
  expect(await resolveTrailer(movie, signal, 2)).toBeNull();
  expect(
    await resolveTrailer(
      {
        ...movie,
        year: "",
        imdb: null,
        embed: "https://rutube.ru/play/embed/123",
      },
      signal,
      1
    )
  ).toMatchObject({ provider: "RuTube" });
});

it("ignores other windows and falls back on fatal player errors", () => {
  const fallback = vi.fn();
  const ui = render(
    <KinopoiskPlayer
      src="https://example.org/player.html#301/14"
      fallback={fallback}
    />
  );
  const frame = ui.container.querySelector("iframe");
  function message(state: string, origin = "https://example.org") {
    fireEvent(
      window,
      new MessageEvent("message", {
        source: frame.contentWindow,
        origin,
        data: { type: "rutor-trailer", state },
      })
    );
  }
  message("failed", "https://other.example");
  expect(fallback).not.toHaveBeenCalled();
  message("ready");
  expect(ui.queryByLabelText("Загружаем трейлер с Кинопоиска")).toBeNull();
  message("failed");
  expect(fallback).toHaveBeenCalledOnce();
});

const widget = (streamUrl: string) =>
  new Response(
    '<script type="application/json" data-state>' +
      encodeURIComponent(
        JSON.stringify({
          models: { trailers: { "14": { id: 14, filmId: 301, streamUrl } } },
        })
      ) +
      "</script>"
  );
const playlist = "https://strm.yandex.ru/vod/example/master.m3u8";
it("validates the film and stream origin before starting playback", async () => {
  const get = vi
    .fn()
    .mockResolvedValueOnce(widget(playlist))
    .mockResolvedValueOnce(widget(playlist))
    .mockResolvedValueOnce(widget("https://evil.org/test.m3u8"))
    .mockResolvedValueOnce(new Response("", { status: 500 }));
  vi.stubGlobal("fetch", get);
  await expect(loadStream("#12")).rejects.toThrow();
  expect(await loadStream("#301/14")).toBe(playlist);
  await expect(loadStream("#300/14")).rejects.toThrow();
  await expect(loadStream("#301/14")).rejects.toThrow();
  await expect(loadStream("#301/14")).rejects.toThrow();
});
it("plays the selected trailer in an isolated frame and cleans up on pagehide", async () => {
  const notify = vi.spyOn(window, "postMessage").mockImplementation(() => {});
  const loadSource = vi.fn(),
    destroy = vi.fn(),
    on = vi.fn();
  vi.doMock("hls.js", () => ({
    default: class {
      static Events = { ERROR: "error" };
      on = on;
      attachMedia = vi.fn();
      loadSource = loadSource;
      destroy = destroy;
    },
  }));
  document.body.innerHTML = "<video></video>";
  location.hash = "#301/14";
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(widget(playlist))
      .mockRejectedValueOnce(Error("offline"))
  );
  await import("@/entries/player");
  await vi.waitFor(() => expect(loadSource).toHaveBeenCalledWith(playlist));
  document.querySelector("video").dispatchEvent(new Event("canplay"));
  expect(notify.mock.calls[0][0]).toMatchObject({ state: "ready" });
  on.mock.calls[0][1]("error", { fatal: true });
  expect(notify.mock.calls[1][0]).toMatchObject({ state: "failed" });
  window.dispatchEvent(new Event("pagehide"));
  expect(destroy).toHaveBeenCalledOnce();
  vi.resetModules();
  await import("@/entries/player");
  await vi.waitFor(() => expect(notify).toHaveBeenCalledTimes(3));
  vi.doUnmock("hls.js");
});

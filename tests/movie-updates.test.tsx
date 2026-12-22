// @vitest-environment jsdom
import {
  createEditor,
  $getRoot,
  $createParagraphNode,
  $createTextNode,
} from "lexical";
import { writeBb } from "@/features/release/components/CommentEditor/lib/write-bb";
import { parseBb } from "@/features/release/components/CommentEditor/lib/parse-bb";
import { BbNode } from "@/features/release/components/CommentEditor/lib/bb-node";

import { it, expect, vi, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { movieCatalog } from "@/core/movies/movie-catalog";
import { parseMovie } from "@/core/movies/parse-movie";
import { loadMeta } from "@/core/movies/load-meta";
import { releaseUrl } from "@/core/updates/release-url";
import { latestRelease } from "@/core/updates/latest-release";
import { checkUpdate } from "@/core/updates/check-update";
import { ReleaseUpdate } from "@/features/popup/components/ReleaseUpdate";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("resolves only known movie endpoints for a release tab", async () => {
  const sender = {
    id: "test",
    frameId: 0,
    tab: {} as chrome.tabs.Tab,
    url: "https://rutor.info/torrent/42",
  };
  vi.stubGlobal("chrome", { runtime: { id: "test" } });
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(
        '<rating><kp_rating num_vote="15">8.88</kp_rating><imdb_rating>8.5</imdb_rating></rating>'
      )
    )
    .mockResolvedValueOnce(
      new Response('<h3>В ролях</h3><a href="/name/100/">Имя</a>')
    )
    .mockResolvedValueOnce(
      new Response(
        '<script type="application/ld+json">{"@type":"TVSeries","aggregateRating":{"ratingValue":8},"actor":[{"name":"Иван","url":"/person/42-ivan"}]}</script><a href="/person/42-ivan"><img src="https://media.themoviedb.org/t/p/w100/1.jpg"></a>'
      )
    );
  vi.stubGlobal("fetch", request);
  const call = (source: string) =>
    new Promise((resolve) =>
      movieCatalog(
        { type: "movie-data", source, id: "45", series: true },
        sender,
        resolve
      )
    );
  expect(
    movieCatalog(
      { type: "movie-data", source: "kp", id: "../bad", series: false },
      sender,
      vi.fn()
    )
  ).toBeUndefined();
  expect(await call("rating")).toEqual({ kp: 8.88, imdb: 8.5 });
  expect(await call("kp")).toMatchObject({ cast: [{ name: "Имя" }] });
  expect(await call("tmdb")).toMatchObject({
    tmdb: 8,
    cast: [
      { name: "Иван", photo: "https://media.themoviedb.org/t/p/w100/1.jpg" },
    ],
  });
  expect(await call("kp")).toBeNull();
  const data = parseMovie(
    '<script type="application/ld+json">x</script><script type="application/ld+json">{"@type":"Movie","actor":[{"name":"Актёр","url":"/name/1/"}]}</script>',
    true
  );
  expect(data.cast[0].photo).toContain("iphone360_1.jpg");
});
it("checks season dates when the original series started earlier", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          metas: [{ name: "Example", releaseInfo: "2021", id: "tt123456" }],
        })
      )
      .mockResolvedValueOnce(
        Response.json({
          meta: { videos: [{ season: 2, firstAired: "2023-02-01" }] },
        })
      )
  );
  expect(
    await loadMeta(
      { name: "Example", kind: "series", year: "2024", season: 2 },
      new AbortController().signal
    )
  ).toBeNull();
});
it("notifies once per published ZIP, compares numbers and builds a fixed GitHub URL", async () => {
  const data = { releaseVersion: "1.1", releaseChecked: 0 };
  const notify = vi.fn();
  vi.stubGlobal("chrome", {
    runtime: { getManifest: () => ({ version: "1.9" }) },
    storage: {
      local: {
        get: async () => data,
        set: async (patch: typeof data) => Object.assign(data, patch),
      },
    },
    notifications: { create: notify },
  });
  const json = { tag_name: "v1.10", assets: [{ name: "Rutor-Modern.zip" }] };
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...json, prerelease: true }))
    .mockResolvedValueOnce(Response.json(json))
    .mockResolvedValueOnce(Response.json(json));
  vi.stubGlobal("fetch", request);
  expect(releaseUrl("1.8")).toBeUndefined();
  expect(releaseUrl("1.9.0")).toBeUndefined();
  expect(releaseUrl("1.10/attack")).toBeUndefined();
  await checkUpdate();
  expect(notify).not.toHaveBeenCalled();
  await checkUpdate();
  await checkUpdate();
  data.releaseChecked = 0;
  await checkUpdate();
  expect(request).toHaveBeenCalledTimes(3);
  expect(notify).toHaveBeenCalledExactlyOnceWith(
    "release:1.10",
    expect.objectContaining({ type: "basic" })
  );
  const popup = render(<ReleaseUpdate />);
  expect(
    (await popup.findByText("Скачать обновление v1.10")).getAttribute("href")
  ).toBe(
    "https://github.com/rGillyazanov/rutor-modern/releases/download/v1.10/Rutor-Modern.zip"
  );
  const check = popup.getByRole("button", { name: "Проверить обновления" });
  request.mockResolvedValueOnce(Response.json(json));
  fireEvent.click(check);
  await popup.findByText("Обновление уже найдено.");
  expect(notify).toHaveBeenCalledOnce();
  request.mockResolvedValueOnce(Response.json({ ...json, tag_name: "v1.11" }));
  fireEvent.click(check);
  await popup.findByText("Уведомление передано Chrome.");
  expect(notify).toHaveBeenLastCalledWith("release:1.11", expect.anything());
  request.mockRejectedValueOnce(new Error("offline"));
  fireEvent.click(check);
  await popup.findByText(/Не удалось проверить GitHub/);
});

it("checks again on the next hourly alarm and skips already notified releases", async () => {
  const data = {
    releaseVersion: "1.2",
    releaseChecked: Date.now() - 60 * 60 * 1000,
  };
  const create = vi.fn();
  vi.stubGlobal("chrome", {
    runtime: { getManifest: () => ({ version: "1.2" }) },
    storage: {
      local: {
        get: async () => data,
        set: async (patch: typeof data) => Object.assign(data, patch),
      },
    },
    notifications: { create },
  });
  const fetchRelease = vi.fn(async () =>
    Response.json({
      tag_name: "v1.2.1",
      assets: [{ name: "Rutor-Modern.zip" }],
    })
  );
  vi.stubGlobal("fetch", fetchRelease);
  await checkUpdate();
  await checkUpdate();
  expect(fetchRelease).toHaveBeenCalledOnce();
  expect(create).toHaveBeenCalledExactlyOnceWith(
    "release:1.2.1",
    expect.objectContaining({ title: "Rutor Modern v1.2.1" })
  );
  expect(await checkUpdate(true)).toEqual({
    version: "1.2.1",
    notified: false,
  });
  expect(create).toHaveBeenCalledOnce();
});
it("keeps literal unmatched tags and serializes native Lexical formatting safely", () => {
  const editor = createEditor({ nodes: [BbNode] });
  editor.update(
    () => {
      const paragraph = $createParagraphNode().append(
        ...parseBb("[/b] [quote=Тест][b]Текст[/b][/quote] [i]"),
        $createTextNode("да").toggleFormat("italic")
      );
      $getRoot().append(paragraph);
      expect(writeBb()).toBe(
        "[/b] [quote=Тест][b]Текст[/b][/quote] [i][i]да[/i]"
      );
    },
    { discrete: true }
  );
});

it("uses the published badge on GitHub API rate limits", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 403 }))
      .mockResolvedValueOnce(
        new Response(
          "<!-- release-badges:start -->\n[Download](https://github.com/rGillyazanov/rutor-modern/releases/download/v1.12.3/Rutor-Modern.zip)"
        )
      )
  );
  expect(await latestRelease()).toBe("1.12.3");
});

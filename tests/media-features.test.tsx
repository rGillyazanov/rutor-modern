// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { expect, vi, it, afterEach } from "vitest";
import { mediaTags } from "@/core/listing/services/media-tags";
import { loadPoster } from "@/core/listing/services/load-poster";
import { readTrailer } from "@/core/site/services/read-trailer";
import { lookupTrailer } from "@/features/release/components/Trailer/lookup-trailer";
import { SeriesButton } from "@/core/series/components/SeriesButton";
import { TooltipProvider } from "@/shared/ui/tooltip";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("parses release formats independently, including SDR, DV and multiple voices", () => {
  const row = {
    name: "Фильм (2007) WEB-DLRip-AVC 1080p | Dolby Vision | D, P | Studio",
  };
  expect(mediaTags(row)).toMatchObject({
    year: ["2007"],
    hdr: ["Dolby Vision"],
    voice: ["Дубляж", "Многоголосая", "Studio"],
    codec: ["H.264"],
  });
  expect(mediaTags(row)).toBe(mediaTags(row));
  expect(mediaTags({ name: "Выпуск (2026) HEVC 4K HDR10+" })).toMatchObject({
    hdr: ["HDR", "HDR10+"],
    codec: ["H.265"],
    quality: ["2160p"],
  });
  expect(mediaTags({ name: "Фильм (2024) SDR 8K" })).toMatchObject({
    hdr: ["SDR"],
    quality: ["4320p"],
  });
});

it("rejects foreign poster requests and unrelated markup", async () => {
  const signal = new AbortController().signal;
  const request = vi
    .fn()
    .mockResolvedValueOnce(new Response("", { status: 404 }))
    .mockResolvedValueOnce(new Response("<img src='/not-a-poster'>"));
  vi.stubGlobal("fetch", request);
  expect(await loadPoster("https://example.com/torrent/15", signal)).toBeNull();
  expect(request).not.toHaveBeenCalled();
  expect(await loadPoster("/torrent/15", signal)).toBeNull();
  expect(await loadPoster("/torrent/16", signal)).toBeNull();
});

it("only embeds supported player IDs and matches exact Cinemeta title and year", async () => {
  const signal = new AbortController().signal;
  const from = (url: string) => {
    const el = document.createElement("div");
    el.innerHTML = '<a href="' + url + '">Трейлер</a>';
    return readTrailer("Матрица / The Matrix (1999) 1080p", el);
  };
  const direct = from("https://youtu.be/FVI84Dfx2-I");
  expect(await lookupTrailer(direct, signal)).toBe(
    "https://www.youtube-nocookie.com/embed/FVI84Dfx2-I"
  );
  const id = "a".repeat(32);
  expect(from("https://rutube.ru/video/" + id + "/").embed).toBe(
    "https://rutube.ru/play/embed/" + id
  );
  const movie = from("https://youtube.com.evil.example/watch?v=FVI84Dfx2-I");
  expect(movie.embed).toBeUndefined();
  const result = { id: "tt0133093", name: "The Matrix", releaseInfo: "1999" };
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ metas: [result, result] }))
    .mockResolvedValueOnce(Response.json({ metas: [result] }))
    .mockResolvedValueOnce(
      Response.json({
        meta: { trailers: [{ type: "Trailer", source: "FVI84Dfx2-I" }] },
      })
    )
    .mockResolvedValueOnce(new Response("", { status: 503 }));
  vi.stubGlobal("fetch", request);
  expect(await lookupTrailer(movie, signal)).toBeNull();
  expect(await lookupTrailer(movie, signal)).toContain("FVI84Dfx2-I");
  await expect(lookupTrailer(movie, signal)).rejects.toThrow();
});

it("does not claim to follow a series after failed persistence", async () => {
  vi.stubGlobal("chrome", {
    storage: { local: { set: vi.fn().mockRejectedValue(Error("quota")) } },
  });
  const ui = render(
    <TooltipProvider>
      <SeriesButton id="123" title="Тест [S01]" />
    </TooltipProvider>
  );
  fireEvent.click(ui.getByText("Следить за сериалом"));
  await ui.findByText("Повторить");
});

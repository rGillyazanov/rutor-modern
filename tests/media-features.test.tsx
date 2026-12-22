// @vitest-environment jsdom
import { PreviewDetails } from "@/core/listing/components/ReleaseTitle/PreviewDetails";
import { previewSections } from "@/core/listing/services/preview-sections";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { expect, vi, it, afterEach } from "vitest";
import { mediaTags } from "@/core/listing/services/media-tags";
import { loadPreview } from "@/core/listing/services/load-preview";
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

it("reads TMDB IDs only on a trusted host", () => {
  const el = document.createElement("div");
  el.innerHTML = '<a href="https://www.themoviedb.org/tv/123-test">TMDB</a>';
  expect(readTrailer("Test [S01]", el)?.tmdb).toBe("123");
});
it("keeps single breaks and paragraph gaps in the sheet", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        new Response(
          '<table id="details"><tr><td></td><td>Название<br />\nГод<br>\n<br>\nОписание</td></tr></table>'
        )
      )
  );
  expect(
    (await loadPreview("/torrent/77", new AbortController().signal))
      ?.description
  ).toBe("Название\nГод\n\nОписание");
});
it("rejects foreign poster requests and unrelated markup", async () => {
  const signal = new AbortController().signal;
  const request = vi
    .fn()
    .mockResolvedValueOnce(new Response("", { status: 404 }))
    .mockResolvedValueOnce(new Response("<img src='/not-a-poster'>"));
  vi.stubGlobal("fetch", request);
  expect(
    await loadPreview("https://example.com/torrent/15", signal)
  ).toBeNull();
  expect(request).not.toHaveBeenCalled();
  expect(await loadPreview("/torrent/15", signal)).toBeNull();
  expect(await loadPreview("/torrent/16", signal)).toBeNull();
});

it("only embeds supported player IDs and matches exact Cinemeta title and year", async () => {
  const signal = new AbortController().signal;
  const from = (url: string) => {
    const el = document.createElement("div");
    el.innerHTML = '<a href="' + url + '">Трейлер</a>';
    return readTrailer("Матрица / The Matrix (1999) 1080p", el);
  };
  const direct = from("https://youtu.be/FVI84Dfx2-I");
  expect(direct.embed).toBe(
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

it("separates synopsis, metadata and technical lines in a preview", () => {
  expect(
    previewSections(
      "Жанр: Драма\n\nО фильме: Описание\nТекст\nФайл\nВидео: 1080p"
    )
  ).toEqual({
    facts: [{ label: "Жанр", value: "Драма" }],
    summary: ["Описание", "Текст"],
    technical: [{ label: "Видео", value: "1080p" }],
  });
});

it("trims a long overview without losing its contents", () => {
  const view = render(
    <PreviewDetails
      description={"Длинное описание ".repeat(50) + "Конец текста"}
    />
  );
  expect(view.queryByText(/Конец текста/)).toBeNull();
  fireEvent.click(view.getByText("Читать полностью"));
  expect(view.getByText(/Конец текста/)).toBeTruthy();
  fireEvent.click(view.getByText("Свернуть"));
  view.rerender(<PreviewDetails description="" />);
  expect(view.getByText("Описание отсутствует")).toBeTruthy();
});

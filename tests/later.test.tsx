// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { LaterButton } from "@/core/later/components/LaterButton";
import { LaterList } from "@/core/later/components/LaterList";
import { laterStore } from "@/core/later/later-store";
import { defaultPreferences } from "@/core/preferences/default-preferences";
import { ProfileTransfer } from "@/features/popup/components/ProfileTransfer";
import { profileFile } from "@/features/popup/lib/profile-file";
import { TooltipProvider } from "@/shared/ui/tooltip";

const valid = {
  app: "rutor-modern",
  version: 1,
  settings: defaultPreferences,
  later: [] as const,
};
const file = (contents: unknown, size = 100) =>
  ({ size, text: async () => JSON.stringify(contents) }) as File;
const item = { id: "42", title: "Название", savedAt: 1000 };
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("rejects foreign, corrupt or oversized backups before any storage update", async () => {
  for (const data of [
    file(valid, 13 * 1024 * 1024),
    file({ ...valid, version: 2 }),
    file({ ...valid, series: [{ id: "bad" }] }),
    file({ ...valid, settings: { ...defaultPreferences, theme: "red" } }),
    file({ ...valid, settings: { ...defaultPreferences, uiMode: "invalid" } }),
    ...[
      null,
      1,
      { ...item, id: "../settings" },
      { ...item, title: " " },
      { ...item, savedAt: -1 },
    ].map((entry) => file({ ...valid, later: [entry] })),
  ]) {
    await expect(profileFile.read(data)).rejects.toThrow();
  }
});

it("keeps older exported profiles compatible with the new UI modes", async () => {
  const { uiMode: _, ...old } = valid.settings;
  const legacy = await profileFile.read(file({ ...valid, settings: old }));
  expect(legacy.settings.uiMode).toBe("shadcn");
  const animated = await profileFile.read(
    file({ ...valid, settings: { ...old, uiMode: "animate" } })
  );
  expect(animated.settings.uiMode).toBe("animate");
});

it("keeps only supported fields and one copy of each release", async () => {
  const contents = await profileFile.read(
    file({
      ...valid,
      series: [{ id: "17", title: "Тест [S01]" }],
      settings: { ...defaultPreferences, cookie: "private" },
      later: [item, { ...item, url: "https://invalid.example/" }],
    })
  );
  expect(contents.later).toEqual([item]);
  expect(contents.settings).not.toHaveProperty("cookie");
  expect(contents.settings).not.toHaveProperty("readNews");
});

it("leaves a failed save unmarked and offers retry", async () => {
  vi.stubGlobal("chrome", {
    storage: { local: { set: vi.fn().mockRejectedValue(Error("quota")) } },
  });
  const ui = render(
    <TooltipProvider>
      <LaterButton href="/torrent/125/slug" title="Тест" withText />
    </TooltipProvider>
  );
  fireEvent.click(ui.getByText("Скачать позже"));
  expect((await ui.findByText("Повторить")).getAttribute("aria-pressed")).toBe(
    "false"
  );
});

it("reports a failed import without announcing a successful restore", async () => {
  vi.stubGlobal("chrome", {
    storage: { local: { set: vi.fn().mockRejectedValue(Error("quota")) } },
  });
  const ui = render(<ProfileTransfer preferences={defaultPreferences} />);
  fireEvent.change(ui.getByLabelText("Файл профиля"), {
    target: {
      files: [file({ ...valid, series: [{ id: "777", title: "Test [S01]" }] })],
    },
  });
  fireEvent.click(await ui.findByText("Применить"));
  await ui.findByText(/Не удалось сохранить профиль/);
});

it("shows newest entries first and progressively renders long lists", () => {
  laterStore.apply(
    Object.fromEntries(
      Array.from({ length: 31 }, (_, index) => [
        "later:" + index,
        { id: String(index), title: "Запись " + index, savedAt: index + 1 },
      ])
    )
  );
  const ui = render(
    <TooltipProvider>
      <LaterList />
    </TooltipProvider>
  );
  expect(ui.getAllByRole("link")).toHaveLength(30);
  expect(ui.getAllByRole("link")[0].textContent).toBe("Запись 30");
  fireEvent.click(ui.getByText("Показать ещё"));
  expect(ui.getAllByRole("link")).toHaveLength(31);
});

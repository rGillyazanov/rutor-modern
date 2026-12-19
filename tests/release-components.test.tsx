// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { CommentThread } from "@/features/release/components/Comments/components/CommentThread";
import { FileList } from "@/features/release/components/FileList";
import { RichSlot } from "@/features/release/components/RichSlot";
import { Spoiler } from "@/features/release/components/Spoiler";
import { SpoilerBody } from "@/features/release/components/SpoilerBody";
import { GallerySlide } from "@/features/release/gallery/components/GallerySlide";
import { ReleasePoster } from "@/features/release/gallery/components/ReleasePoster";

import { deferred } from "./deferred";

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  window.history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
});

it("does not fetch files for a closed list or render an invalid poster", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);

  const { container } = render(
    <QueryClientProvider client={new QueryClient()}>
      <FileList path="/descriptions/1.files" open={false} />
      <ReleasePoster src="javascript:invalid" />
    </QueryClientProvider>
  );

  expect(container.childElementCount).toBe(0);
  expect(request).not.toHaveBeenCalled();
});

it("skips invalid screenshot URLs, HTML comments and anchors with no destination", () => {
  const { container } = render(
    <SpoilerBody
      raw={'<!--note--><img src="javascript:invalid"><a href="">Кадр</a>'}
      label="Скриншоты"
      nestedSpoiler={Spoiler}
    />
  );

  expect(container.textContent).toBe("Кадр");
  expect(container.querySelector("img, a")).toBeNull();
});

it("leaves modifier clicks and unrelated links to the original page", () => {
  const host = document.createElement("div");
  const source = document.createElement("section");

  document.body.append(host);
  source.slot = "description";
  source.innerHTML = `<div class="hidewrap"></div>
 <a href="https://example.org/photo.png"><img src="https://example.org/thumb/photo.jpeg"></a>
 <a href="#help">Помощь</a>`;
  host.append(source);

  const root = host.attachShadow({ mode: "open" });
  const container = document.createElement("div");
  root.append(container);
  const view = render(<RichSlot name="description" />, { container });

  const events = [
    new Event("click", { bubbles: true }),
    new MouseEvent("click", { ctrlKey: true, bubbles: true, cancelable: true }),
    new MouseEvent("click", { bubbles: true, cancelable: true }),
  ];

  source.dispatchEvent(events[0]);
  source.dispatchEvent(events[1]);
  source.lastElementChild.dispatchEvent(events[2]);

  expect(events.every((event) => !event.defaultPrevented)).toBe(true);
  expect(source.querySelector(".rm-accordion")).toBeNull();
  view.unmount();
});

it("loads another batch of comments when the sentinel enters view, even outside the extension root", () => {
  let notify: () => void;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        notify = () => callback([{ isIntersecting: true }]);
      }
      observe() {}
      disconnect() {}
    }
  );
  window.history.replaceState(null, "", "#c_2");
  const messages = Array.from({ length: 85 }, (_, index) => ({
    id: "c_" + index,
    body: "body" + index,
    author: "Автор",
    title: "",
    date: "",
    rating: "",
  }));

  const { container } = render(<CommentThread messages={messages} />);

  expect(container.querySelectorAll("[data-comment]")).toHaveLength(40);
  act(() => notify());
  expect(container.querySelectorAll("[data-comment]")).toHaveLength(80);
});

it("waits for the host and image before showing the first frame", async () => {
  const message = deferred<string>();
  const viewer = "https://postimg.cc/DWXNbJGt";
  const thumb = "https://i.postimg.cc/ABC/thumb.jpg";
  const original = "https://i.postimg.cc/XYZ/full.jpg";
  const onReady = vi.fn();

  vi.stubGlobal("chrome", { runtime: { sendMessage: () => message.promise } });

  const view = render(
    <QueryClientProvider client={new QueryClient()}>
      <GallerySlide
        active
        index={0}
        item={{ thumb, full: thumb, original: viewer }}
        onReady={onReady}
      />
    </QueryClientProvider>
  );

  expect(view.container.querySelector("img")).toBeNull();
  expect(view.getByRole("status").textContent).toContain("Загружаем оригинал");

  message.resolve(original);
  const image = await view.findByAltText("Изображение 1");

  expect(image.getAttribute("src")).toBe(original);
  expect(image.classList.contains("invisible")).toBe(true);
  expect(view.container.querySelector(".low-res")).toBeNull();

  fireEvent.load(image);

  expect(image.classList.contains("invisible")).toBe(false);
  expect(onReady).toHaveBeenCalledWith(0, original);
});

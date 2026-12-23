import type { ViewerRequest } from "@/core/media/types/viewer-request.types";
import { findOriginalImage } from "@/core/media/find-original-image";
import { getViewerUrl } from "@/core/media/get-viewer-url";

export class OriginalImageLoader {
  constructor(
    private readonly request: typeof fetch = fetch.bind(globalThis),
    private readonly maxBytes = 768 * 1024
  ) {}

  private async load(url: string): Promise<string | undefined> {
    const response = await this.request(url, {
      signal: AbortSignal.timeout(6000),
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
    });

    if (
      !response.ok ||
      !response.body ||
      !response.headers.get("content-type")?.includes("text/html") ||
      Number(response.headers.get("content-length")) > this.maxBytes
    ) {
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = "";
    let total = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        total += value.byteLength;

        if (total > this.maxBytes) {
          return;
        }

        text += decoder.decode(value, { stream: true });
      }
    } finally {
      await reader.cancel();
    }

    return findOriginalImage(url, text);
  }

  private async respond(
    url: string,
    reply: (value: string | null) => void
  ): Promise<void> {
    let image: string | null = null;

    try {
      image = (await this.load(url)) ?? null;
    } catch {
      // Timeout or offline: let the gallery keep its preview.
    }

    reply(image);
  }

  handle = (
    message: ViewerRequest,
    sender: chrome.runtime.MessageSender,
    reply: (response: string | null) => void
  ): boolean | undefined => {
    if (
      message?.type !== "viewer-original" ||
      sender.id !== chrome.runtime.id ||
      !sender.tab ||
      sender.frameId !== 0 ||
      !/^https?:\/\/(?:www\.)?rutor\.(?:info|is)\//i.test(sender.url || "")
    ) {
      return;
    }

    const url = getViewerUrl(message.viewer);

    if (!url) {
      return;
    }

    void this.respond(url, reply);

    return true;
  };
}

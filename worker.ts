import { viewerAddress, findOriginal } from "./metadata";
export class OriginalImageLoader {
  constructor(
    private readonly request: typeof fetch = fetch.bind(globalThis),
    private readonly maxBytes = 768 * 1024,
  ) {}
  private async load(url: string) {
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
    )
      return;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = "",
      total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > this.maxBytes) return;
        text += decoder.decode(value, { stream: true });
      }
    } finally {
      await reader.cancel();
    }
    return findOriginal(url, text);
  }
  private async respond(url: string, reply: (value: string | null) => void) {
    let image: string | null = null;
    try {
      image = (await this.load(url)) ?? null;
    } catch {
      // Timeout or offline: let the gallery keep its preview.
    }
    reply(image);
  }
  handle = (
    message: { type?: string; viewer?: string },
    sender: chrome.runtime.MessageSender,
    reply: (response: string | null) => void,
  ) => {
    if (
      message?.type !== "viewer-original" ||
      sender.id !== chrome.runtime.id ||
      !sender.tab ||
      sender.frameId !== 0 ||
      !/^https?:\/\/(?:www\.)?rutor\.info\//i.test(sender.url || "")
    )
      return;
    const url = viewerAddress(message.viewer);
    if (!url) return;
    void this.respond(url, reply);
    return true;
  };
}
chrome.runtime.onMessage.addListener(new OriginalImageLoader().handle);

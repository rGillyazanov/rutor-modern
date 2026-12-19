import { viewerAddress, findOriginal } from "./metadata";
export class OriginalImageLoader {
  constructor(
    private readonly request: typeof fetch = fetch,
    private readonly maxBytes = 768 * 1024,
  ) {}
  async load(url: string) {
    const response = await this.request(url, {
      signal: AbortSignal.timeout(6000),
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
    });
    if (
      !response.ok ||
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
        if (total > this.maxBytes) break;
        text += decoder.decode(value, { stream: true });
      }
    } finally {
      await reader.cancel();
    }
    return findOriginal(url, text);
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
    this.load(url).then(
      (result) => reply(result || null),
      () => reply(null),
    );
    return true;
  };
}
chrome.runtime.onMessage.addListener(new OriginalImageLoader().handle);

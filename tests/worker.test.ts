import { it, expect, vi } from "vitest";
it("only accepts viewer requests from top-level Rutor tabs, and bounds response sizes", async () => {
  const register = vi.fn();
  vi.stubGlobal("chrome", {
    runtime: { id: "test", onMessage: { addListener: register } },
  });
  try {
    const { OriginalImageLoader } = await import("../worker");
    const viewer = "https://postimg.cc/DWXNbJGt";
    const link = "https://i.postimg.cc/abcdefgh/pic.png";
    const fetcher = vi.fn<typeof fetch>();
    const loader = new OriginalImageLoader(fetcher, 256);
    const sender = {
      tab: {} as chrome.tabs.Tab,
      id: "test",
      frameId: 0,
      url: "https://rutor.info/torrent/123",
    };
    const message = { type: "viewer-original", viewer };
    const reply = vi.fn();
    expect(register).toHaveBeenCalledOnce();
    expect(
      loader.handle(message, { ...sender, frameId: 1 }, reply),
    ).toBeUndefined();
    expect(
      loader.handle(
        { ...message, viewer: "https://example.com" },
        sender,
        reply,
      ),
    ).toBeUndefined();
    expect(
      loader.handle(
        message,
        { ...sender, url: "https://another-site.example/" },
        reply,
      ),
    ).toBeUndefined();
    expect(fetcher).not.toHaveBeenCalled();
    function request() {
      return new Promise((resolve) =>
        expect(loader.handle(message, sender, resolve)).toBe(true),
      );
    }
    const html = (body: string) =>
      new Response(body, { headers: { "content-type": "text/html" } });
    fetcher.mockResolvedValueOnce(
      html('<meta property="og:image" content="' + link + '">'),
    );
    expect(await request()).toBe(link);
    expect(fetcher).toHaveBeenCalledWith(
      viewer,
      expect.objectContaining({
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
      }),
    );
    fetcher
      .mockResolvedValueOnce(new Response("wrong"))
      .mockResolvedValueOnce(html("x".repeat(257)))
      .mockRejectedValueOnce(Error("offline"));
    for (let i = 0; i < 3; i++) expect(await request()).toBeNull();
    // Reject partial metadata even when an early chunk contains a plausible URL.
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode(
            '<meta property="og:image" content="' + link + '">',
          ),
        );
        controller.enqueue(new Uint8Array(300));
        controller.close();
      },
    });
    fetcher.mockResolvedValueOnce(
      new Response(stream, { headers: { "content-type": "text/html" } }),
    );
    expect(await request()).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

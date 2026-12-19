import { it, expect, vi } from "vitest";
const listener = { addListener: vi.fn() };
const alarms = { onAlarm: listener };
const notifications = { onClicked: listener };
it("only accepts viewer requests from top-level Rutor tabs, and bounds response sizes", async () => {
  const register = vi.fn();
  vi.stubGlobal("chrome", {
    alarms,
    notifications,
    runtime: {
      id: "test",
      onStartup: listener,
      onInstalled: listener,
      onMessage: { addListener: register },
    },
  });
  try {
    await import("@/entries/worker");
    const { OriginalImageLoader } =
      await import("@/core/media/original-image-loader");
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
    expect(register).toHaveBeenCalledTimes(2);
    expect(
      loader.handle(message, { ...sender, frameId: 1 }, reply)
    ).toBeUndefined();
    expect(
      loader.handle(
        { ...message, viewer: "https://example.com" },
        sender,
        reply
      )
    ).toBeUndefined();
    expect(
      loader.handle(
        message,
        { ...sender, url: "https://another-site.example/" },
        reply
      )
    ).toBeUndefined();
    expect(fetcher).not.toHaveBeenCalled();
    function request() {
      return new Promise((resolve) =>
        expect(loader.handle(message, sender, resolve)).toBe(true)
      );
    }
    const html = (body: string) =>
      new Response(body, { headers: { "content-type": "text/html" } });
    fetcher.mockResolvedValueOnce(
      html('<meta property="og:image" content="' + link + '">')
    );
    expect(await request()).toBe(link);
    expect(fetcher).toHaveBeenCalledWith(
      viewer,
      expect.objectContaining({
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
      })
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
            '<meta property="og:image" content="' + link + '">'
          )
        );
        controller.enqueue(new Uint8Array(300));
        controller.close();
      },
    });
    fetcher.mockResolvedValueOnce(
      new Response(stream, { headers: { "content-type": "text/html" } })
    );
    expect(await request()).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("calls the native worker fetch with its global receiver and returns the signed original", async () => {
  vi.stubGlobal("chrome", {
    alarms,
    notifications,
    runtime: {
      id: "test",
      onStartup: listener,
      onInstalled: listener,
      onMessage: { addListener: vi.fn() },
    },
  });
  const name = "_a95d2fcb4dd800f17029fe9ac93054cf.png";
  const viewer = "https://fastpic.org/view/129/2026/1219/" + name + ".html";
  const signed =
    "https://i129.fastpic.org/big/2026/1219/cf/" +
    name +
    "?md5=test&expires=1900000000";
  const request = vi.fn(async function (this: unknown) {
    if (this !== globalThis) throw new TypeError("Illegal invocation");
    return new Response(
      '<a id="imga" href="' + signed.replace("&", "&amp;") + '"></a>',
      { headers: { "content-type": "text/html; charset=UTF-8" } }
    );
  });
  vi.stubGlobal("fetch", request);
  try {
    await import("@/entries/worker");
    const { OriginalImageLoader } =
      await import("@/core/media/original-image-loader");
    const loader = new OriginalImageLoader();
    const result = await new Promise((resolve) => {
      expect(
        loader.handle(
          { type: "viewer-original", viewer },
          {
            id: "test",
            tab: {} as chrome.tabs.Tab,
            frameId: 0,
            url: "https://rutor.info/torrent/581356",
          },
          resolve
        )
      ).toBe(true);
    });
    expect(result).toBe(signed);
    expect(request).toHaveBeenCalledWith(
      viewer.replace("/view/", "/fullview/"),
      expect.objectContaining({ credentials: "omit" })
    );
  } finally {
    vi.unstubAllGlobals();
  }
});

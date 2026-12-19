import { getViewerUrl } from "@/core/media/get-viewer-url";

export function findOriginalImage(
  page: string,
  html: string
): string | undefined {
  const source = getViewerUrl(page);

  if (!source) {
    return;
  }

  const isPostImage = source.startsWith("https://postimg.cc/");
  const candidates: string[] = [];
  const [, , server, year, day, file] = new URL(source).pathname.split("/");

  // Read only URL attributes. Never execute or inject the host's document.
  for (const match of html.matchAll(
    /<(meta|img|link|input|a)\s+([^>]{1,4096})>/gi
  )) {
    const attributes = Object.fromEntries(
      Array.from(
        match[2].matchAll(/\b([a-z:-]+)\s*=\s*(["'])(.*?)\2/gi),
        (attribute) => [attribute[1].toLowerCase(), attribute[3]]
      )
    );
    let value: string;

    if (
      /^(?:og:image(?::secure_url)?|twitter:image(?::src)?)$/i.test(
        attributes.property || attributes.name
      )
    ) {
      value = attributes.content;
    } else if (attributes.rel === "image_src") {
      value = attributes.href;
    } else if (attributes.id === "direct") {
      value = attributes.value;
    } else if (/^(?:pic|image|main-image|original|img)$/i.test(attributes.id)) {
      value = attributes.src;
    } else if (!isPostImage && attributes.id === "imga") {
      value = attributes.href;
    } else if (!isPostImage && match[1].toLowerCase() === "img") {
      value = attributes.src;
    }

    if (!value) {
      continue;
    }

    let url: URL;

    try {
      url = new URL(value.replaceAll("&amp;", "&"), source);
    } catch {
      continue;
    }

    if (
      url.username ||
      url.password ||
      url.port ||
      !/^https?:$/.test(url.protocol) ||
      !/\.(?:png|jpe?g|gif|webp|avif)$/i.test(url.pathname)
    ) {
      continue;
    }

    if (isPostImage) {
      if (
        url.hostname !== "i.postimg.cc" ||
        url.pathname.split("/")[1] === new URL(source).pathname.split("/")[1]
      ) {
        continue;
      }
    } else {
      // FastPic publishes signed links on /fullview/. Only use the matching image, never ads or downloads.
      const name = file.slice(0, -5);
      const folder = name.split(".")[0].slice(-2);

      if (
        !["i" + server + ".fastpic.org", "i" + server + ".fastpic.ru"].includes(
          url.hostname
        ) ||
        url.pathname !==
          "/big/" + year + "/" + day + "/" + folder + "/" + name ||
        url.searchParams.has("dl")
      ) {
        continue;
      }

      if (url.searchParams.has("md5") && url.searchParams.has("expires")) {
        return "https://" + url.host + url.pathname + url.search;
      }
    }

    url.protocol = "https:";

    if (attributes.id === "direct" || attributes.id === "pic") {
      return url.href;
    }

    candidates.push(url.href);
  }

  return candidates[0];
}

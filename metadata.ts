// Public, single-image viewer URLs only. Normalize hosts before the worker fetches anything.
export function viewerAddress(value: unknown) {
  if (typeof value !== "string" || value.length > 1024) return;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return;
  }
  if (
    !/^https?:$/.test(url.protocol) ||
    url.username ||
    url.password ||
    url.port
  )
    return;
  const server = url.hostname.match(/^i(\d{1,4})\.fastpic\.(?:org|ru)$/)?.[1];
  const big = url.pathname.match(
    /^\/big\/(\d{4}\/\d{4})\/([\da-f]{2})\/(_?[\da-f]{30}\2\.(?:png|jpe?g|gif|webp|avif))$/i,
  );
  if (server && big)
    return (
      "https://fastpic.org/fullview/" +
      server +
      "/" +
      big[1] +
      "/" +
      big[3] +
      ".html"
    );
  if (
    /^(?:www\.)?postimg\.cc$/.test(url.hostname) &&
    /^\/[\da-z]{6,12}\/?$/i.test(url.pathname)
  )
    return "https://postimg.cc" + url.pathname;
  if (
    /^(?:www\.)?fastpic\.(?:org|ru)$/.test(url.hostname) &&
    /^\/(?:full)?view\/\d{1,4}\/\d{4}\/\d{4}\/_?[\da-f]{32}\.(?:png|jpe?g|gif|webp|avif)\.html$/i.test(
      url.pathname,
    )
  )
    return (
      "https://fastpic.org" + url.pathname.replace(/^\/view\//, "/fullview/")
    );
}
export function findOriginal(page: string, html: string) {
  const source = viewerAddress(page);
  if (!source) return;
  const post = source.startsWith("https://postimg.cc/");
  const images = [];
  const [, , server, year, day, file] = new URL(source).pathname.split("/");
  // Read only URL attributes. Never execute or inject the host's document.
  for (const match of html.matchAll(
    /<(meta|img|link|input|a)\s+([^>]{1,4096})>/gi,
  )) {
    const props = Object.fromEntries(
      Array.from(
        match[2].matchAll(/\b([a-z:-]+)\s*=\s*(["'])(.*?)\2/gi),
        (m) => [m[1].toLowerCase(), m[3]],
      ),
    );
    let value: string;
    if (
      /^(?:og:image(?::secure_url)?|twitter:image(?::src)?)$/i.test(
        props.property || props.name,
      )
    )
      value = props.content;
    else if (props.rel === "image_src") value = props.href;
    else if (props.id === "direct") value = props.value;
    else if (/^(?:pic|image|main-image|original|img)$/i.test(props.id))
      value = props.src;
    else if (!post && props.id === "imga") value = props.href;
    else if (!post && match[1].toLowerCase() === "img") value = props.src;
    if (!value) continue;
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
    )
      continue;
    if (post) {
      if (
        url.hostname !== "i.postimg.cc" ||
        url.pathname.split("/")[1] === new URL(source).pathname.split("/")[1]
      )
        continue;
    } else {
      // FastPic publishes signed links on /fullview/. Only use the matching image, never ads or downloads.
      const name = file.slice(0, -5);
      const folder = name.split(".")[0].slice(-2);
      if (
        !["i" + server + ".fastpic.org", "i" + server + ".fastpic.ru"].includes(
          url.hostname,
        ) ||
        url.pathname !==
          "/big/" + year + "/" + day + "/" + folder + "/" + name ||
        url.searchParams.has("dl")
      )
        continue;
      if (url.searchParams.has("md5") && url.searchParams.has("expires"))
        return "https://" + url.host + url.pathname + url.search;
    }
    url.protocol = "https:";
    if (props.id === "direct" || props.id === "pic") return url.href;
    images.push(url.href);
  }
  return images[0];
}

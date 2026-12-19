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
    return "https://fastpic.org" + url.pathname;
}
export function findOriginal(page: string, html: string) {
  const source = viewerAddress(page);
  if (!source) return;
  const post = source.startsWith("https://postimg.cc/");
  const images = [];
  // Read only URL attributes. Never execute or inject the host's document.
  for (const match of html.matchAll(
    /<(meta|img|link|input)\s+([^>]{1,4096})>/gi,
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
      const id = source.match(/([a-f\d]{32})\./i)?.[1];
      if (
        !/^i\d+\.fastpic\.(?:org|ru)$/.test(url.hostname) ||
        !url.pathname.includes(id) ||
        /\/thumbs?\//i.test(url.pathname)
      )
        continue;
    }
    url.protocol = "https:";
    if (props.id === "direct" || props.id === "pic") return url.href;
    images.push(url.href);
  }
  return images[0];
}

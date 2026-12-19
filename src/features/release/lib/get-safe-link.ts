export function getSafeLink(value: string): string | undefined {
  if (!value) {
    return;
  }

  try {
    const url = new URL(value, location.href);

    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.href;
    }
  } catch {}
}

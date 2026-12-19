export function normalizeImageUrl(value?: string): string | undefined {
  if (!value) {
    return;
  }

  try {
    const url = new URL(value, location.href);

    if (!/^https?:$/.test(url.protocol) || url.username || url.password) {
      return;
    }

    return url.href;
  } catch {
    return undefined;
  }
}

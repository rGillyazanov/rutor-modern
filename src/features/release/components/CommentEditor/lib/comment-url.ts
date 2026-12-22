export function commentUrl(input: string): string | undefined {
  const value = input.trim();
  if (!/^https?:\/\//i.test(value) || /[\s[\]\\]/.test(value)) return;
  const url = URL.canParse(value) ? new URL(value) : undefined;
  if (!url || url.username || url.password) return;
  return value;
}

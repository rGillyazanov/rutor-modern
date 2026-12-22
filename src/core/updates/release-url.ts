export function releaseUrl(version: string) {
  if (!/^\d{1,5}(?:\.\d{1,5}){1,3}$/.test(version)) return;
  const installed = chrome.runtime.getManifest().version.split(".").map(Number);
  const parts = version.split(".").map(Number);
  for (let i = 0; i < 4; i++) {
    const delta = (parts[i] ?? 0) - (installed[i] ?? 0);
    if (delta > 0)
      return (
        "https://github.com/rGillyazanov/rutor-modern/releases/download/v" +
        version +
        "/Rutor-Modern.zip"
      );
    if (delta < 0) return;
  }
}

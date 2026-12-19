// Never leave the original page hidden if the extension is reloaded during startup.
async function preparePage(root: HTMLElement): Promise<void> {
  root.setAttribute("data-rm-loading", "");

  const reveal = (): void => {
    root.removeAttribute("data-rm-loading");
    root.removeAttribute("data-rm-night-start");
  };

  setTimeout(reveal, 1400);

  try {
    const { enabled, theme } = await chrome.storage.local.get([
      "enabled",
      "theme",
    ]);

    if (enabled === false) {
      reveal();
    } else if (theme === "dark" && root.hasAttribute("data-rm-loading")) {
      root.setAttribute("data-rm-night-start", "");
    }
  } catch {
    reveal();
  }
}

if (document.documentElement) {
  void preparePage(document.documentElement);
}

export {};

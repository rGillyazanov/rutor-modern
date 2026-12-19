// Briefly mask the old layout during parsing. Slow or incompatible pages remain accessible.
if (document.documentElement) {
  document.documentElement.setAttribute("data-rm-loading", "");
  setTimeout(
    () => document.documentElement.removeAttribute("data-rm-loading"),
    1400,
  );
  chrome.storage.local.get(["enabled", "theme"]).then(({ enabled, theme }) => {
    if (enabled === false)
      document.documentElement.removeAttribute("data-rm-loading");
    else if (theme === "dark")
      document.documentElement.setAttribute("data-rm-night-start", "");
  });
}

export {};

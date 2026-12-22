// Runs in the Rutor document before site scripts can save a reference to window.open.
// Never redirect to a URL supplied by a pop-under. Let the clicked link navigate.
(() => {
  window.open = () => null;
  window.addEventListener(
    "click",
    (event) => {
      if (
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = event
        .composedPath()
        .find(
          (node) =>
            node instanceof HTMLAnchorElement || node instanceof HTMLAreaElement
        );

      if (!link?.hasAttribute("href")) {
        return;
      }

      // Only deliberate extension actions may open a new tab.
      if (
        event.isTrusted &&
        (link.hasAttribute("data-rm-original") ||
          link.hasAttribute("data-rm-trailer") ||
          link.hasAttribute("data-rm-movie") ||
          link.hasAttribute("data-rm-comment")) &&
        link.getRootNode() === document.getElementById("rm-root")?.shadowRoot &&
        /^https?:$/.test(link.protocol)
      ) {
        return;
      }

      if (link.target || document.querySelector("base[target]")) {
        link.target = "_self";
      }

      if (
        /\b(?:window\.)?open\s*\(/i.test(link.getAttribute("onclick") || "") &&
        /^https?:$/.test(link.protocol) &&
        !link.getAttribute("href").startsWith("#")
      ) {
        event.stopImmediatePropagation();
      }

      if (/^javascript:/i.test(link.protocol)) {
        event.preventDefault();
      }
    },
    true
  );
})();

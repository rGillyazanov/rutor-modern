export const getLink = (element: Element) =>
  element instanceof HTMLAnchorElement &&
  /^(https?:|magnet:)/.test(element.protocol)
    ? element.href
    : null;

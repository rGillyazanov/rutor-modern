export type DomBridge = {
  setAttribute: (element: Element, name: string, value?: string) => void;
  hide: (element: Element) => void;
  move: (
    element: Element,
    slot: string,
    onlyChildren?: boolean,
    className?: string
  ) => string | undefined;
  signal: AbortSignal;
};

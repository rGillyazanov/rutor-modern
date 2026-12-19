import * as React from "react";

const MOBILE_BREAKPOINT_REM = 48;

export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(
    undefined
  );

  React.useEffect(() => {
    const root = document.documentElement;
    const query = window.matchMedia("(width < 48rem)");

    // Text-only zoom can change rem units without changing the viewport.
    const onChange = (): void => {
      const rem = Number.parseFloat(getComputedStyle(root).fontSize);

      setIsMobile(
        query.matches || window.innerWidth < MOBILE_BREAKPOINT_REM * rem
      );
    };

    const observer = new MutationObserver(onChange);

    observer.observe(root, {
      attributes: true,
      attributeFilter: ["style"],
    });
    window.addEventListener("resize", onChange);
    query.addEventListener("change", onChange);
    onChange();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onChange);
      query.removeEventListener("change", onChange);
    };
  }, []);

  return !!isMobile;
}

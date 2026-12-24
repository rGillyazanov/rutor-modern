import { ArrowUp } from "@/shared/ui/icons";
import { useEffect, useState } from "react";
import type { JSX } from "react";

import type { BackToTopProps } from "@/app/components/BackToTop/types/back-to-top-props.types";
import { Fade } from "@/shared/components/Fade";
import { scrollToTop } from "@/shared/lib/scroll-to-top";
import { Button } from "@/shared/ui/button";

export function BackToTop({ host }: BackToTopProps): JSX.Element {
  const [isVisible, setVisible] = useState(false);
  const [isAtBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const sentinel = host.shadowRoot.querySelector("[data-slot=sidebar-inset]");
    const observer = new IntersectionObserver(
      ([entry]) =>
        setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "620px 0px 0px 0px" }
    );

    observer.observe(sentinel.querySelector("#page-start"));

    const footerObserver = new IntersectionObserver(([entry]) =>
      setAtBottom(entry.isIntersecting)
    );

    footerObserver.observe(sentinel.querySelector("footer.site-end"));

    return () => {
      observer.disconnect();
      footerObserver.disconnect();
    };
  }, [host]);

  return (
    <Fade>
      {isVisible && !isAtBottom && (
        <Button
          aria-label="Наверх"
          title="Наверх"
          className="back-top"
          variant="outline"
          size="icon"
          onClick={scrollToTop}
        >
          <ArrowUp />
        </Button>
      )}
    </Fade>
  );
}

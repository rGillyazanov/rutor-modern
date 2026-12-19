import { AnimatePresence, m, useReducedMotion } from "motion/react";
import type { JSX } from "react";

import type { FadeProps } from "@/shared/components/Fade/types/fade-props.types";

export function Fade({
  children,
  change = "open",
  className,
}: FadeProps): JSX.Element {
  const reduced = useReducedMotion();

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
    >
      {children && (
        <m.div
          key={change}
          className={className}
          initial={{
            opacity: 0,
            y: reduced ? 0 : -4,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reduced ? 0 : 0.14,
            ease: "easeOut",
          }}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}

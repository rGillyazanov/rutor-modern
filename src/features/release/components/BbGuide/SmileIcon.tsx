import { useState, type JSX } from "react";

import type { BbExample } from "@/core/models/types/bb-example.types";

export function SmileIcon({ item }: { item: BbExample }): JSX.Element {
  const [broken, setBroken] = useState(false);
  if (broken || !item.image)
    return <span className="truncate font-mono text-xs">{item.code}</span>;
  return (
    <img
      alt=""
      className="size-6 object-contain"
      src={item.image}
      loading="lazy"
      onError={() => setBroken(true)}
    />
  );
}

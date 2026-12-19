import { useWindowVirtualizer } from "@tanstack/react-virtual";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type React from "react";
import type { JSX } from "react";

import { ReleaseEntry } from "@/core/listing/components/ReleaseEntry";
import type { VirtualReleaseListProps } from "@/core/listing/components/VirtualReleaseList/types/virtual-release-list-props.types";
import type { VirtualRow } from "@/core/listing/components/VirtualReleaseList/types/virtual-row.types";
import { TableBody } from "@/shared/ui/table";

export function VirtualReleaseList({
  rows,
  card,
  compact,
}: VirtualReleaseListProps): JSX.Element {
  const anchor = useRef(null);
  const [viewport, setViewport] = useState({
    width: 0,
    top: 0,
  });
  const [showAll, setShowAll] = useState(false);

  useLayoutEffect(() => {
    function update(): void {
      const bounds = anchor.current.getBoundingClientRect();
      const width = Math.round(bounds.width);
      const top = Math.round(bounds.top + window.scrollY);

      setViewport((previous) =>
        previous.width === width && previous.top === top
          ? previous
          : {
              width,
              top,
            }
      );
    }

    update();

    const observer = new ResizeObserver(update);

    observer.observe(anchor.current.parentElement);
    observer.observe(anchor.current.closest("main"));
    window.addEventListener("resize", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  // Let Chrome's Find command search offscreen titles too.
  useEffect(() => {
    const handleFind = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
        setShowAll(true);
      }
    };

    window.addEventListener("keydown", handleFind);

    return () => window.removeEventListener("keydown", handleFind);
  }, []);

  const columnCount = card
    ? Math.max(1, Math.floor((viewport.width + 12) / 346))
    : 1;
  const count = Math.ceil(rows.length / columnCount);
  const getKey = useCallback(
    (rowIndex: number) => rows[rowIndex * columnCount].url + "|" + rowIndex,
    [columnCount, rows]
  );
  const virtualizer = useWindowVirtualizer({
    count,
    estimateSize: () =>
      card ? 158 : viewport.width < 735 ? 112 : compact ? 54 : 69,
    enabled: !showAll,
    getItemKey: getKey,
    overscan: card ? 4 : 8,
    scrollMargin: viewport.top,
    useFlushSync: false,
  });
  // Row heights depend on layout and data, even when the item count is unchanged.
  const layout = useMemo(
    () => ({
      rows,
      columnCount,
      card,
      compact,
      width: viewport.width,
    }),
    [rows, columnCount, card, compact, viewport.width]
  );

  useLayoutEffect(() => {
    if (layout.width && layout.rows.length) {
      virtualizer.measure();
    }
  }, [layout, virtualizer]);

  const items: VirtualRow[] = showAll
    ? Array.from({ length: count }, (_, index) => ({
        index,
        key: getKey(index),
      }))
    : virtualizer.getVirtualItems();
  const topPadding = showAll
    ? 0
    : Math.max(0, (items[0]?.start || 0) - viewport.top);
  const bottomPadding = showAll
    ? 0
    : Math.max(
        0,
        virtualizer.getTotalSize() - (items.at(-1)?.end || 0) + viewport.top
      );
  const Body = card ? "div" : TableBody;

  return (
    <>
      <Body
        aria-hidden="true"
        ref={anchor}
        style={{ height: topPadding }}
      />
      {items.map((item) => (
        <Body
          key={item.key}
          className={card ? "card-band" : undefined}
          style={
            card
              ? ({ "--cols": columnCount } as React.CSSProperties)
              : undefined
          }
          data-index={item.index}
          ref={showAll ? undefined : virtualizer.measureElement}
        >
          {rows
            .slice(item.index * columnCount, (item.index + 1) * columnCount)
            .map((release, offset) => (
              <ReleaseEntry
                release={release}
                key={release.url}
                card={card}
                index={item.index * columnCount + offset}
              />
            ))}
        </Body>
      ))}
      <Body
        aria-hidden="true"
        style={{ height: bottomPadding }}
      />
    </>
  );
}

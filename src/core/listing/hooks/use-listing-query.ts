import { useCallback, useEffect, useRef, useState } from "react";

import { defaultFilters } from "@/core/listing/contents/default-filters";
import { defaultSort } from "@/core/listing/contents/default-sort";
import { ListingQuery } from "@/core/listing/services/listing-query";
import type { ListingState } from "@/core/listing/types/listing-state.types";

function readLocation(): ListingState {
  return ListingQuery.read(location.search);
}

export function useListingQuery() {
  const [state, setState] = useState(readLocation);
  const current = useRef(state);
  const editingText = useRef(false);

  useEffect(() => {
    function restore() {
      editingText.current = false;
      current.current = readLocation();
      setState(current.current);
    }

    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  const update = useCallback((change: Partial<ListingState>) => {
    const previous = current.current;
    const next = { ...previous, ...change };
    const href = new ListingQuery(next).href(location.href);
    const typing =
      Boolean(next.filter.text) && next.filter.text !== previous.filter.text;

    // Keep a single history entry for consecutive edits of the search field.
    if (href !== location.href) {
      if (typing && editingText.current) {
        history.replaceState(history.state, "", href);
      } else {
        history.pushState(history.state, "", href);
      }
    }

    editingText.current = typing;
    current.current = next;
    setState(next);
  }, []);

  const setSort = useCallback(
    (sort: ListingState["sort"]) => update({ sort }),
    [update]
  );

  return {
    ...state,
    setSort,
    setFilter: (filter: ListingState["filter"]) => update({ filter }),
    reset: () => update({ filter: defaultFilters, sort: defaultSort }),
  };
}

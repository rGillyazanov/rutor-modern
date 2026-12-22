import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { loadSmiles } from "@/features/release/components/CommentEditor/lib/load-smiles";
import { smilePattern } from "@/features/release/components/CommentEditor/lib/smile-pattern";

export function useSmiles(text: string) {
  const { data } = useQuery({
    queryKey: ["rutor-smiles"],
    queryFn: loadSmiles,
    enabled: /:[\w.!?-]+:|[:;]-[)(DP]|:hmmm/.test(text),
    staleTime: 3600000,
    retry: false,
  });
  return useMemo(
    () => ({
      pattern: smilePattern(data ?? []),
      items: new Map(data?.map((item) => [item.code, item])),
    }),
    [data]
  );
}

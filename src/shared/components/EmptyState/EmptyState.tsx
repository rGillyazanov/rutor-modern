import type { JSX } from "react";

import type { EmptyStateProps } from "@/shared/components/EmptyState/types/empty-state-props.types";
import { Button } from "@/shared/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/shared/ui/empty";

export function EmptyState({
  title = "Ничего не найдено",
  note,
  reset,
}: EmptyStateProps): JSX.Element {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{note}</EmptyDescription>
      </EmptyHeader>
      {reset && (
        <EmptyContent>
          <Button
            variant="outline"
            onClick={reset}
          >
            Сбросить фильтры
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}

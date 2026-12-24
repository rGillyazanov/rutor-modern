import { ChevronDown } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { ResultPaginationProps } from "@/features/catalog/components/ResultPagination/types/result-pagination-props.types";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/shared/ui/pagination";

export function ResultPagination({
  pages,
}: ResultPaginationProps): JSX.Element {
  const current = pages.find((page) => !page.href);
  const previous = pages.find((page) => page.number === current.number - 1);
  const next = pages.find((page) => page.number === current.number + 1);

  return (
    <Pagination aria-label="Страницы раздач">
      <PaginationContent className="gap-2">
        {previous && (
          <PaginationItem>
            <PaginationPrevious
              aria-label="Предыдущая страница"
              text="Предыдущая"
              href={previous.href}
            />
          </PaginationItem>
        )}
        <PaginationItem>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  className="tabular-nums"
                />
              }
            >
              <span className="sr-only">Страница</span>
              {current.number} из {pages.at(-1).number}
              <ChevronDown data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="center"
              className="max-h-72"
            >
              <DropdownMenuGroup>
                {pages.map(({ number, href, range }) => (
                  <DropdownMenuItem
                    key={number}
                    disabled={!href}
                    nativeButton={false}
                    render={
                      <a
                        href={href}
                        aria-current={href ? undefined : "page"}
                      />
                    }
                  >
                    Страница {number}
                    {range && (
                      <span className="ms-auto text-xs text-muted-foreground tabular-nums">
                        {range}
                      </span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </PaginationItem>
        {next && (
          <PaginationItem>
            <PaginationNext
              aria-label="Следующая страница"
              text="Следующая"
              href={next.href}
            />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
}

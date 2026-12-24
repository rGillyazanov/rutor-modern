import { useQuery } from "@tanstack/react-query";
import { File as FileIcon } from "@/shared/ui/icons";
import type { JSX } from "react";

import { fetchFiles } from "@/features/release/api/fetch-files";
import type { FileListProps } from "@/features/release/components/FileList/types/file-list-props.types";
import { Hint } from "@/shared/components/Hint";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Empty, EmptyHeader, EmptyTitle } from "@/shared/ui/empty";
import { Table, TableBody, TableCell, TableRow } from "@/shared/ui/table";

export function FileList({ path, open }: FileListProps): JSX.Element | null {
  const query = useQuery({
    queryKey: ["files", path],
    queryFn: ({ signal }) => fetchFiles(path, signal),
    enabled: open,
    staleTime: Infinity,
    retry: false,
  });

  if (!open) {
    return null;
  }

  if (query.isPending) {
    return (
      <Alert
        role="status"
        aria-busy="true"
      >
        <AlertTitle>Загружаем файлы…</AlertTitle>
      </Alert>
    );
  }

  if (query.isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Не удалось загрузить список файлов</AlertTitle>
        <AlertDescription>
          <Button
            type="button"
            variant="outline"
            onClick={() => query.refetch()}
          >
            Повторить
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!query.data.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Список файлов пуст</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="file-browser">
      <Table aria-label="Файлы раздачи">
        <TableBody>
          {query.data.map((row) => (
            <TableRow key={row.join("\0")}>
              {row.map((cell, cellIndex) => (
                <TableCell key={cellIndex === 0 ? "name" : "size-" + cell}>
                  {cellIndex === 0 ? (
                    <div className="file-name">
                      <FileIcon />
                      <span>{cell}</span>
                    </div>
                  ) : (
                    <Hint label={cell}>
                      <span className="file-size">
                        {cell.replace(/\s*\([\d\s]+(?:Bytes)?\)$/i, "")}
                      </span>
                    </Hint>
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

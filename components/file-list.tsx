import { File as FileIcon } from "lucide-react";
import { Hint } from "./hints";
import { useQuery } from "@tanstack/react-query";
import {
  Button,
  Alert,
  AlertTitle,
  AlertDescription,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Empty,
  EmptyHeader,
  EmptyTitle,
} from "./index";

export async function fetchFiles(path: string, signal: AbortSignal) {
  if (!/^\/descriptions\/\d+\.files$/.test(path))
    throw Error("Invalid list path");
  const response = await fetch(path, {
    signal,
    redirect: "error",
    credentials: "same-origin",
  });
  if (!response.ok) throw Error("HTTP " + response.status);
  const markup = await response.text();
  // Parse only table text in an inert template. Never insert remote HTML.
  const template = document.createElement("template");
  template.innerHTML = "<table>" + markup + "</table>";
  const rows = Array.from(template.content.querySelectorAll("tr"), (tr) =>
    Array.from(tr.cells, (td) => td.textContent?.trim() || ""),
  );
  if (markup.trim() && !rows.length) throw Error("Invalid file list");
  return rows;
}

export function FileList({ path, open }: { path: string; open: boolean }) {
  const query = useQuery({
    queryKey: ["files", path],
    queryFn: ({ signal }) => fetchFiles(path, signal),
    enabled: open,
    staleTime: Infinity,
    retry: false,
  });
  if (!open) return null;
  if (query.isPending)
    return (
      <Alert role="status" aria-busy="true">
        <AlertTitle>Загружаем файлы…</AlertTitle>
      </Alert>
    );
  if (query.isError)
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
  if (!query.data.length)
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Список файлов пуст</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  return (
    <div className="file-browser">
      <Table aria-label="Файлы раздачи">
        <TableBody>
          {query.data.map((row) => (
            <TableRow key={row.join("\0")}>
              {row.map((cell, j) => (
                <TableCell key={j === 0 ? "name" : "size-" + cell}>
                  {j === 0 ? (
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

export async function fetchFiles(
  path: string,
  signal: AbortSignal
): Promise<string[][]> {
  if (!/^\/descriptions\/\d+\.files$/.test(path)) {
    throw Error("Invalid list path");
  }

  const response = await fetch(path, {
    signal,
    redirect: "error",
    credentials: "same-origin",
  });

  if (!response.ok) {
    throw Error("HTTP " + response.status);
  }

  const markup = await response.text();
  // Parse only table text in an inert template. Never insert remote HTML.
  const template = document.createElement("template");

  template.innerHTML = "<table>" + markup + "</table>";

  const rows = Array.from(template.content.querySelectorAll("tr"), (row) =>
    Array.from(row.cells, (cell) => cell.textContent?.trim() || "")
  );

  if (markup.trim() && !rows.length) {
    throw Error("Invalid file list");
  }

  return rows;
}

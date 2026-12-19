export async function addBookmark(id: string): Promise<string> {
  const response = await fetch("/bookmarks.php", {
    method: "POST",
    credentials: "same-origin",
    redirect: "error",
    headers: { "X-Requested-With": "XMLHttpRequest" },
    body: new URLSearchParams({
      access_method: "ajax",
      action: "add_bookmark",
      torrent_id: id,
    }),
  });
  const code = (await response.text()).trim();

  if (!response.ok || !["0", "2", "3", "5"].includes(code)) {
    throw Error("Bookmark failed");
  }

  return code;
}

import type { ProfileSection } from "@/core/models/types/profile-section.types";

export function profileSection(url: URL): ProfileSection | undefined {
  const { pathname, searchParams } = url;
  const comments = pathname.match(
    /^\/profile\/\d+\/(comments|upload_comments|bookmark_comments)(?:\/\d+)?\/?$/
  );

  if (comments) return comments[1] as ProfileSection;
  if (pathname === "/bookmarks.php") return "bookmarks";
  if (
    pathname === "/b.php" &&
    /^\d+$/.test(searchParams.get("uploaded_by") ?? "")
  )
    return "uploads";
  if (/^\/browse\/\d+\/\d+\/[1-9]\d*(?:\/|$)/.test(pathname))
    return "publications";
}

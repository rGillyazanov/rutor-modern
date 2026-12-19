import { readProfile } from "@/core/site/services/read-profile";

export async function fetchProfileName(
  signal: AbortSignal
): Promise<string | null> {
  const response = await fetch("/profile.php", {
    credentials: "same-origin",
    mode: "same-origin",
    signal,
  });
  if (!response.ok || response.redirected) return null;

  const doc = new DOMParser().parseFromString(
    await response.text(),
    "text/html"
  );
  return readProfile(doc.querySelector("#content"))?.name ?? null;
}

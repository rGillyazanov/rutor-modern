export async function latestRelease(): Promise<string | undefined> {
  const response = await fetch(
    "https://api.github.com/repos/rGillyazanov/rutor-modern/releases/latest",
    {
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    }
  );

  if (response.status === 403 || response.status === 429) {
    // The release workflow writes this badge after publishing the scanned ZIP.
    const badge = await fetch(
      "https://raw.githubusercontent.com/rGillyazanov/rutor-modern/main/README.md",
      {
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!badge.ok) return;
    const markdown = await badge.text();
    return markdown.match(
      /<!-- release-badges:start -->[\s\S]*?https:\/\/github\.com\/rGillyazanov\/rutor-modern\/releases\/download\/v(\d+(?:\.\d+){1,3})\/Rutor-Modern\.zip\)/
    )?.[1];
  }
  if (!response.ok) return;
  const release = await response.json();
  const version = release.tag_name?.match(/^v([\d.]+)$/)?.[1];
  if (
    !version ||
    release.draft ||
    release.prerelease ||
    !release.assets?.some(
      (a: { name: string }) => a.name === "Rutor-Modern.zip"
    )
  )
    return;
  return version;
}

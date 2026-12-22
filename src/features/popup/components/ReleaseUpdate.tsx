import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";
import { releaseUrl } from "@/core/updates/release-url";
export function ReleaseUpdate() {
  const [version, setVersion] = useState("");
  useEffect(() => {
    void chrome.storage.local
      .get("releaseVersion")
      .then(({ releaseVersion }) => setVersion(String(releaseVersion)));
  }, []);
  const url = releaseUrl(version);
  return url ? (
    <div className="flex flex-col gap-1 text-xs text-muted-foreground">
      <Button
        nativeButton={false}
        render={
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          />
        }
        size="sm"
      >
        Скачать обновление v{version}
      </Button>
      Распакуйте ZIP в папку расширения и нажмите «Перезагрузить» на
      chrome://extensions.
    </div>
  ) : null;
}

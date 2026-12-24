import { Magnet } from "lucide-react";
import { Download } from "@/shared/ui/icons";
import type { JSX } from "react";

import { LaterButton } from "@/core/later/components/LaterButton";
import type { ReleaseActionsProps } from "@/core/listing/components/ReleaseActions/types/release-actions-props.types";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";

export function ReleaseActions({ release }: ReleaseActionsProps): JSX.Element {
  return (
    <div className="flex items-center justify-end gap-1">
      <LaterButton
        href={release.url}
        title={release.name}
      />
      {release.magnet && (
        <Hint label="Открыть magnet-ссылку">
          <Button
            nativeButton={false}
            render={<a href={release.magnet} />}
            size="icon-sm"
            variant="ghost"
            aria-label={"Открыть magnet-ссылку «" + release.title + "»"}
          >
            <Magnet />
          </Button>
        </Hint>
      )}
      {release.download && (
        <Hint label="Скачать торрент">
          <Button
            nativeButton={false}
            render={<a href={release.download} />}
            size="icon-sm"
            variant="outline"
            aria-label={"Скачать торрент «" + release.title + "»"}
          >
            <Download />
          </Button>
        </Hint>
      )}
    </div>
  );
}

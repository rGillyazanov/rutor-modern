import { Magnet } from "lucide-react";
import { Download } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { DownloadLinksProps } from "@/features/release/components/DownloadLinks/types/download-links-props.types";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";

export function DownloadLinks({
  info,
  iconOnly = false,
}: DownloadLinksProps): JSX.Element {
  const links = [
    {
      href: info.download,
      label: "Скачать торрент",
      Icon: Download,
      variant: "default",
    },
    {
      href: info.magnet,
      label: "Magnet",
      Icon: Magnet,
      variant: "outline",
    },
  ] as const;

  return (
    <div className="download-links flex flex-wrap gap-2">
      {(iconOnly ? [...links].reverse() : links)
        .filter(({ href }) => href)
        .map(({ href, label, Icon, variant }) => {
          const link = (
            <Button
              key={label}
              size={iconOnly ? "icon" : "sm"}
              variant={variant}
              role="link"
              aria-label={iconOnly ? label : undefined}
              nativeButton={false}
              render={
                <a
                  href={href}
                  title={
                    !iconOnly && href === info.download ? info.file : undefined
                  }
                />
              }
            >
              <Icon data-icon={iconOnly ? undefined : "inline-start"} />
              {!iconOnly && label}
            </Button>
          );

          return iconOnly ? (
            <Hint
              key={label}
              label={label}
              side="bottom"
            >
              {link}
            </Hint>
          ) : (
            link
          );
        })}
    </div>
  );
}

import { Download, Ellipsis, Magnet } from "lucide-react";
import { useState } from "react";
import type { JSX } from "react";

import type { DownloadToolsProps } from "@/features/release/components/ReleaseOverview/components/DownloadTools/types/download-tools-props.types";
import { Hint } from "@/shared/components/Hint";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { CardContent, CardHeader } from "@/shared/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

export function DownloadTools({ info }: DownloadToolsProps): JSX.Element {
  const [showSearch, setShowSearch] = useState(false);

  return (
    <>
      <CardHeader className="release-tools">
        {info.download && (
          <Button
            nativeButton={false}
            render={
              <a
                href={info.download}
                title={info.file}
              />
            }
          >
            <Download data-icon="inline-start" />
            Скачать торрент{info.size ? " · " + info.size : ""}
          </Button>
        )}
        {info.magnet && (
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={info.magnet} />}
          >
            <Magnet data-icon="inline-start" />
            Magnet
          </Button>
        )}
        {info.extras.length > 0 && (
          <DropdownMenu modal={false}>
            <Hint label="Ещё действия">
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Ещё действия"
                  />
                }
              >
                <Ellipsis />
              </DropdownMenuTrigger>
            </Hint>
            <DropdownMenuContent
              align="start"
              className="actions-menu"
            >
              <DropdownMenuGroup>
                {info.extras.map((action) =>
                  action.href ? (
                    <DropdownMenuItem
                      key={action.href || action.label}
                      nativeButton={false}
                      render={<a href={action.href} />}
                    >
                      {action.label}
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem
                      key={action.href || action.label}
                      onClick={
                        action.search
                          ? () => setShowSearch((visible) => !visible)
                          : action.invoke
                      }
                    >
                      {action.label}
                    </DropdownMenuItem>
                  )
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardHeader>
      {showSearch && (
        <CardContent>
          <Alert>
            <AlertTitle>Поиск из адресной строки</AlertTitle>
            <AlertDescription>
              В Chrome откройте «Настройки» → «Поисковая система» → «Управление
              поисковыми системами и поиском по сайту». Добавьте Rutor с адресом{" "}
              <code>https://rutor.info/search/%s</code>.
            </AlertDescription>
            <Button
              size="sm"
              variant="link"
              onClick={() => setShowSearch(false)}
            >
              Закрыть
            </Button>
          </Alert>
        </CardContent>
      )}
    </>
  );
}

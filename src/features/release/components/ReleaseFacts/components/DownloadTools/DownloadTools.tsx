import { Ellipsis } from "lucide-react";
import { useState } from "react";
import type { JSX } from "react";

import { DownloadLinks } from "@/features/release/components/DownloadLinks";
import type { DownloadToolsProps } from "@/features/release/components/ReleaseFacts/components/DownloadTools/types/download-tools-props.types";
import { Hint } from "@/shared/components/Hint";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { CardFooter } from "@/shared/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

export function DownloadTools({
  info,
  children,
}: DownloadToolsProps): JSX.Element {
  const [showSearch, setShowSearch] = useState(false);

  return (
    <CardFooter className="flex-wrap gap-2 max-sm:gap-x-1">
      <DownloadLinks info={info} />
      {children}
      {info.extras.length > 0 && (
        <DropdownMenu modal={false}>
          <Hint label="Ещё действия">
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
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
      {showSearch && (
        <Alert className="w-full">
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
      )}
    </CardFooter>
  );
}

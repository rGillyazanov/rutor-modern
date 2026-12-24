import { ArrowUp } from "@/shared/ui/icons";
import type { JSX } from "react";

import { logoUrl } from "@/shared/contents/logo-url";
import { scrollToTop } from "@/shared/lib/scroll-to-top";
import { Button } from "@/shared/ui/button";
import { Separator } from "@/shared/ui/separator";

export function Footer(): JSX.Element {
  return (
    <footer className="site-end">
      <Separator />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <Button
          size="sm"
          className="px-0"
          variant="link"
          nativeButton={false}
          render={<a href="/" />}
        >
          <img
            src={logoUrl}
            alt=""
            width="20"
            height="20"
          />
          Rutor
        </Button>
        <nav
          className="flex flex-wrap gap-x-4"
          aria-label="Ссылки внизу страницы"
        >
          {[
            ["Категории", "/categories"],
            ["Поиск", "/search/"],
            ["Помощь", "/torrent/145012"],
            ["Контакты", "/advertise.php"],
          ].map(([label, url]) => (
            <Button
              key={url}
              className="px-0 text-muted-foreground"
              size="sm"
              variant="link"
              nativeButton={false}
              render={<a href={url} />}
            >
              {label}
            </Button>
          ))}
        </nav>
        <Button
          variant="ghost"
          size="sm"
          className="ms-auto"
          onClick={scrollToTop}
        >
          Наверх
          <ArrowUp data-icon="inline-end" />
        </Button>
      </div>
      <p className="caption">
        Файлы предоставляют пользователи. Администрация не отвечает за их
        содержание. На сервере хранятся только торрент-файлы.
      </p>
    </footer>
  );
}

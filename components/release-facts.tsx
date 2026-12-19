import { Hint, Stamp } from "./hints";
import { parseStamp } from "../dates";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Bookmark,
  BookmarkCheck,
  Star,
  HardDrive,
  Folder,
  ArrowDown,
  ArrowUp,
  ChevronDown,
} from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  CardFooter,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./index";
import { FileList } from "./file-list";
import { Fade } from "../controls";

function BookmarkAction({ id }: { id: string }) {
  const save = useMutation({
    retry: false,
    mutationFn: async () => {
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
      if (!response.ok || !["0", "2", "3", "5"].includes(code))
        throw Error("Bookmark failed");
      return code;
    },
  });
  const done = ["2", "3"].includes(save.data);
  if (save.data === "0")
    return (
      <Button
        size="sm"
        variant="outline"
        nativeButton={false}
        render={<a href="/users.php" />}
      >
        Войдите для закладок
      </Button>
    );
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={save.isPending || done || save.data === "5"}
      onClick={() => save.mutate()}
    >
      {done ? (
        <BookmarkCheck data-icon="inline-start" />
      ) : (
        <Bookmark data-icon="inline-start" />
      )}
      <span aria-live="polite">
        {done
          ? "В закладках"
          : save.isPending
            ? "Сохраняем…"
            : save.isError
              ? "Ошибка. Повторить"
              : save.data === "5"
                ? "Лимит закладок"
                : "В закладки"}
      </span>
    </Button>
  );
}
const fields = {
  Размер: HardDrive,
  Раздают: ArrowUp,
  Качают: ArrowDown,
  Оценка: Star,
};

export function ReleaseFacts({ info }: { info: import("../data").Details }) {
  const [open, toggle] = useState(false);
  const stats = Object.keys(fields)
    .map((label) =>
      info.fields.find((f) => f.label === label && !f.interactive),
    )
    .filter(Boolean);
  const rest = info.fields.filter(
    (f) =>
      !stats.includes(f) &&
      !(f.label === "Категория" && info.category?.href) &&
      !f.bookmark,
  );
  const bookmark = info.fields.find((f) => f.bookmark)?.bookmark;
  const files = info.files;
  return (
    <Card className="facts" size="sm">
      <CardContent className="flex flex-col gap-3">
        <h2 className="sr-only">О раздаче</h2>
        {!!stats.length && (
          <dl className="summary">
            {stats.map(({ label, display }) => {
              const Icon = fields[label as keyof typeof fields],
                val = display.split(" (")[0],
                rating = display.match(/^([\d.,]+) из 10\s*\((\d+)/);
              return (
                <Hint key={label} label={display}>
                  <div>
                    <dt>
                      <Icon
                        className={
                          label === "Раздают"
                            ? "seeds"
                            : label === "Качают"
                              ? "leeches"
                              : ""
                        }
                      />
                      {label}
                    </dt>
                    <dd>
                      {rating ? (
                        <>
                          <Badge variant="secondary" className="score">
                            {rating[1]} из 10
                          </Badge>{" "}
                          <span>
                            {new Intl.NumberFormat("ru").format(+rating[2])}{" "}
                            {plural(+rating[2])}
                          </span>
                        </>
                      ) : (
                        val
                      )}
                    </dd>
                  </div>
                </Hint>
              );
            })}
          </dl>
        )}
        {!!rest.length && (
          <dl className="metadata">
            {rest.map((f) => {
              const date = !f.interactive && parseStamp(f.display);
              return (
                <div key={f.slot}>
                  <dt>{f.label === "Залил" ? "Автор" : f.label}</dt>
                  <dd>
                    {date ? (
                      <Stamp value={f.display} />
                    ) : (
                      <slot name={f.slot} />
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </CardContent>
      {(files || bookmark) && (
        <CardFooter className="flex flex-wrap gap-2">
          {files && (
            <Collapsible
              className="contents"
              open={open}
              onOpenChange={(o) => {
                files.toggle?.();
                toggle(o);
              }}
            >
              <CollapsibleTrigger
                render={<Button size="sm" variant="outline" />}
              >
                <Folder data-icon="inline-start" />
                {files.label}
                <ChevronDown data-icon="inline-end" />
              </CollapsibleTrigger>
              <CollapsibleContent className="order-last w-full" keepMounted>
                <Fade>
                  {open &&
                    (files.path ? (
                      <FileList path={files.path} open={open} />
                    ) : (
                      <slot name={files.slot} />
                    ))}
                </Fade>
              </CollapsibleContent>
            </Collapsible>
          )}
          {bookmark && <BookmarkAction id={bookmark} />}
        </CardFooter>
      )}
    </Card>
  );
}
function plural(count: number) {
  return (
    {
      one: "голос",
      few: "голоса",
      many: "голосов",
      zero: "голосов",
      two: "голоса",
      other: "голосов",
    }[new Intl.PluralRules("ru").select(Number(count))] || "голосов"
  );
}

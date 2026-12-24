import { CodeXml, Smile } from "lucide-react";
import { Check, Copy, Search } from "@/shared/ui/icons";
import { useState, type JSX } from "react";

import type { BbExample } from "@/core/models/types/bb-example.types";
import { SmileIcon } from "@/features/release/components/BbGuide/SmileIcon";
import { exampleName } from "@/features/release/components/BbGuide/example-name";
import { RichSlot } from "@/features/release/components/RichSlot";
import { EmptyState } from "@/shared/components/EmptyState";
import { Hint } from "@/shared/components/Hint";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/shared/ui/input-group";
import { Item, ItemGroup } from "@/shared/ui/item";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/ui/tabs";

export function BbGuide({ examples }: { examples: BbExample[] }): JSX.Element {
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  const query = search.trim().toLowerCase();
  const codes = examples.filter(
    (item) =>
      !item.smile &&
      (exampleName(item.code) + " " + item.code).toLowerCase().includes(query)
  );
  const smiles = examples.filter(
    (item) => item.smile && item.code.toLowerCase().includes(query)
  );

  async function copy(code: string) {
    setError("");
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
    } catch {
      setError("Не удалось скопировать. Выделите код вручную.");
    }
  }

  const empty = (
    <EmptyState
      title="Нет совпадений"
      note="Попробуйте другой запрос."
      reset={() => setSearch("")}
    />
  );
  return (
    <section className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-4">
      <h1>BB-коды и смайлики</h1>
      <Tabs
        defaultValue="codes"
        className="min-w-0 gap-3"
        onValueChange={() => setSearch("")}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="max-w-full">
            <TabsTrigger
              value="codes"
              className="max-sm:text-xs"
            >
              <CodeXml />
              BB-коды<Badge variant="secondary">{codes.length}</Badge>
            </TabsTrigger>
            <TabsTrigger
              value="smiles"
              className="max-sm:text-xs"
            >
              <Smile />
              Смайлики<Badge variant="secondary">{smiles.length}</Badge>
            </TabsTrigger>
          </TabsList>
          <InputGroup className="sm:max-w-72">
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Поиск по справочнику"
              placeholder="Поиск по справочнику…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </InputGroup>
        </div>
        {error && (
          <p
            role="status"
            className="text-sm text-destructive"
          >
            {error}
          </p>
        )}
        <TabsContent value="codes">
          {!codes.length ? (
            empty
          ) : (
            <Card className="gap-0 py-0">
              <CardContent className="px-0">
                <div className="hidden grid-cols-2 gap-6 border-b bg-muted/50 px-4 py-2 text-xs text-muted-foreground md:grid">
                  <span>Код для комментария</span>
                  <span>Как выглядит</span>
                </div>
                <ItemGroup className="bb-examples">
                  {codes.map(({ code, preview }) => {
                    const name = exampleName(code);
                    return (
                      <Item
                        size="xs"
                        key={preview}
                        className="grid min-w-0 grid-cols-1 gap-2 rounded-none px-4 py-3 md:grid-cols-2 md:gap-6"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <h3 className="text-sm font-medium">{name}</h3>
                            <code className="text-xs leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap text-muted-foreground select-all">
                              {code}
                            </code>
                          </div>
                          <Hint
                            label={
                              copied === code ? "Скопировано" : "Копировать код"
                            }
                          >
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label={"Копировать " + name}
                              onClick={() => copy(code)}
                            >
                              {copied === code ? (
                                <Check className="text-emerald-600" />
                              ) : (
                                <Copy />
                              )}
                            </Button>
                          </Hint>
                        </div>
                        <div className="min-w-0">
                          <RichSlot name={preview} />
                        </div>
                      </Item>
                    );
                  })}
                </ItemGroup>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="smiles">
          {!smiles.length ? (
            empty
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
              {smiles.map((item) => (
                <Button
                  key={item.code}
                  variant="outline"
                  aria-label={"Копировать " + item.code}
                  className="relative h-20 min-w-0 flex-col gap-1"
                  onClick={() => copy(item.code)}
                >
                  <SmileIcon item={item} />
                  {item.image && (
                    <code className="max-w-full truncate text-xs font-normal">
                      {item.code}
                    </code>
                  )}
                  {copied === item.code && (
                    <Check className="absolute top-2 right-2 size-3 text-emerald-600" />
                  )}
                </Button>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
      <span
        role="status"
        className="sr-only"
      >
        {copied && "Код скопирован"}
      </span>
    </section>
  );
}

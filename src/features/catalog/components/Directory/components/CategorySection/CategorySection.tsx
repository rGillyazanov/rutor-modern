import { ChevronDown, ChevronRight } from "@/shared/ui/icons";
import React from "react";
import { useState } from "react";
import type { JSX } from "react";

import { categoryPresentation } from "@/core/contents/category-presentation";
import type { CategorySectionProps } from "@/features/catalog/components/Directory/components/CategorySection/types/category-section-props.types";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/ui/collapsible";

export function CategorySection({
  row,
  force,
}: CategorySectionProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const Icon = categoryPresentation[row.kind][0];
  const list = row.items;
  const first = force ? list : list.slice(0, 4);
  const more = list.length > first.length;

  return (
    <Card className={cn("category", open && more && "expanded")}>
      <CardHeader>
        <CardTitle>
          <a href={row.href}>
            <Icon />
            {row.label}
            <ChevronRight />
          </a>
        </CardTitle>
        {!list.length && <CardDescription>Все раздачи раздела</CardDescription>}
      </CardHeader>
      {list.length > 0 && (
        <CardContent>
          <Collapsible
            open={open}
            onOpenChange={setOpen}
          >
            <div className="taglinks">
              {first.map(({ label, href }) => (
                <Button
                  key={href}
                  size="xs"
                  variant="secondary"
                  nativeButton={false}
                  render={<a href={href} />}
                >
                  {label}
                </Button>
              ))}
              {more && (
                <CollapsibleTrigger
                  render={
                    <Button
                      size="xs"
                      variant="outline"
                    />
                  }
                >
                  {open ? "Свернуть" : "Ещё " + (list.length - first.length)}
                  <ChevronDown data-icon="inline-end" />
                </CollapsibleTrigger>
              )}
            </div>
            {more && (
              <CollapsibleContent>
                <div className="taglinks pt-2">
                  {list.slice(4).map(({ group, label, href }, index) => (
                    <React.Fragment key={href}>
                      {group && group !== list[index + 3].group && (
                        <h3 className="w-full pt-2">{group}</h3>
                      )}
                      <Button
                        variant="secondary"
                        size="xs"
                        nativeButton={false}
                        render={<a href={href} />}
                      >
                        {label}
                      </Button>
                    </React.Fragment>
                  ))}
                </div>
              </CollapsibleContent>
            )}
          </Collapsible>
        </CardContent>
      )}
    </Card>
  );
}

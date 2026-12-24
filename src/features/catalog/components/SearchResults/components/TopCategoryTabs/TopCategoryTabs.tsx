import {
  Tabs as AnimatedTabs,
  TabsContent as AnimatedTabsContent,
  TabsContents,
  TabsHighlight,
  TabsHighlightItem,
  TabsList as AnimatedTabsList,
  TabsTrigger as AnimatedTabsTrigger,
} from "@animate-ui/react/primitives/tabs";
import type { JSX } from "react";

import type { TopCategoryTabsProps } from "@/features/catalog/components/SearchResults/components/TopCategoryTabs/types/top-category-tabs-props.types";
import { useAnimatedUI } from "@/shared/ui/mode";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/ui/classic/tabs";

export function TopCategoryTabs({
  value,
  onValueChange,
  panels,
}: TopCategoryTabsProps): JSX.Element {
  const animated = useAnimatedUI();

  if (animated) {
    return (
      <AnimatedTabs
        value={value}
        onValueChange={onValueChange}
        className="min-w-0"
      >
        <div className="top-tabs-scroll">
          <TabsHighlight className="absolute inset-0 rounded-md bg-background shadow-sm dark:bg-input/30">
            <AnimatedTabsList
              aria-label="Категории топа"
              className="flex h-8 w-max min-w-full items-center rounded-lg bg-muted p-[3px]"
            >
              {panels.map((panel) => (
                <TabsHighlightItem
                  key={panel.value}
                  value={panel.value}
                  className="h-full shrink-0"
                >
                  <AnimatedTabsTrigger
                    value={panel.value}
                    className="relative inline-flex h-full items-center justify-center rounded-md border border-transparent px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:border-ring data-[state=active]:text-foreground"
                  >
                    {panel.label}
                  </AnimatedTabsTrigger>
                </TabsHighlightItem>
              ))}
            </AnimatedTabsList>
          </TabsHighlight>
        </div>
        <TabsContents className="mt-3 min-w-0">
          {panels.map((panel) => (
            <AnimatedTabsContent
              key={panel.value}
              value={panel.value}
              className="min-w-0"
            >
              {panel.content}
            </AnimatedTabsContent>
          ))}
        </TabsContents>
      </AnimatedTabs>
    );
  }

  return (
    <Tabs
      value={value}
      onValueChange={onValueChange}
      className="min-w-0"
    >
      <div className="top-tabs-scroll">
        <TabsList
          aria-label="Категории топа"
          className="w-max min-w-full justify-start"
        >
          {panels.map((panel) => (
            <TabsTrigger
              key={panel.value}
              value={panel.value}
              className="flex-none px-2.5"
            >
              {panel.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {panels.map((panel) => (
        <TabsContent
          key={panel.value}
          value={panel.value}
          className="min-w-0 pt-3"
        >
          {panel.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}

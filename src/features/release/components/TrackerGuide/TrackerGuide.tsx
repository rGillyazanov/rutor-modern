import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import type { JSX } from "react";

import type { TrackerGuideProps } from "@/features/release/components/TrackerGuide/types/tracker-guide-props.types";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/shared/ui/item";

export function TrackerGuide({ groups }: TrackerGuideProps): JSX.Element {
  return (
    <div className="reader-guide">
      {groups.map(({ title, links }, index) => {
        const Icon =
          [BookOpen, ArrowUpFromLine, ArrowDownToLine][index] || BookOpen;

        return (
          <section key={title}>
            <h3>
              <Icon />
              {title}
            </h3>
            <ItemGroup asList>
              {links.map((link) => (
                <li key={link.href}>
                  <Item
                    size="xs"
                    render={<a href={link.href} />}
                  >
                    <ItemContent>
                      <ItemTitle>{link.title}</ItemTitle>
                    </ItemContent>
                    <ChevronRight />
                  </Item>
                </li>
              ))}
            </ItemGroup>
          </section>
        );
      })}
    </div>
  );
}

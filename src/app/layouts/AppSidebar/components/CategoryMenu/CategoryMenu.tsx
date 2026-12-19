import { ChevronRightIcon } from "lucide-react";
import type { JSX } from "react";

import type { CategoryMenuProps } from "@/app/layouts/AppSidebar/components/CategoryMenu/types/category-menu-props.types";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/shared/ui/sidebar";

export function CategoryMenu({
  items,
  children,

  path,
}: CategoryMenuProps): JSX.Element {
  return (
    <SidebarGroup>
      <SidebarGroupLabel
        render={
          <a
            href="/categories"
            aria-current={path === "/categories" ? "page" : undefined}
          />
        }
      >
        Категории <ChevronRightIcon className="ms-auto" />
      </SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible
            key={item.title}
            defaultOpen
            render={<SidebarMenuItem />}
          >
            <SidebarMenuButton
              isActive={item.isActive}
              render={<a href={item.url} />}
            >
              {item.icon}
              <span>{item.title}</span>
            </SidebarMenuButton>
            {item.items?.length ? (
              <>
                <CollapsibleTrigger
                  render={
                    <SidebarMenuAction className="aria-expanded:rotate-90" />
                  }
                >
                  <ChevronRightIcon />
                  <span className="sr-only">
                    Подкатегории раздела {item.title}
                  </span>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton
                          isActive={subItem.isActive}
                          render={<a href={subItem.url} />}
                        >
                          <span>{subItem.title}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </>
            ) : null}
          </Collapsible>
        ))}
        {children}
      </SidebarMenu>
    </SidebarGroup>
  );
}

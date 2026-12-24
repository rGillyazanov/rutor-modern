import { ChevronRightIcon } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { CategoryMenuProps } from "@/app/layouts/AppSidebar/components/CategoryMenu/types/category-menu-props.types";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/ui/collapsible";
import {
  useSidebar,
  SidebarGroup,
  SidebarGroupAction,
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
  const { state, isMobile } = useSidebar();
  const rail = state === "collapsed" && !isMobile;
  return (
    <SidebarGroup>
      <Collapsible
        key={String(rail)}
        defaultOpen
      >
        <div className={rail ? "hidden" : "relative"}>
          <SidebarGroupLabel
            render={
              <a
                href="/categories"
                aria-current={path === "/categories" ? "page" : undefined}
              />
            }
          >
            Категории
          </SidebarGroupLabel>
          <CollapsibleTrigger
            aria-label="Список категорий"
            render={<SidebarGroupAction className="category-toggle" />}
          >
            <ChevronRightIcon />
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent keepMounted>
          <SidebarMenu>
            {items.map((item) => (
              <Collapsible
                key={item.title}
                defaultOpen
                render={<SidebarMenuItem />}
              >
                <SidebarMenuButton
                  tooltip={item.title}
                  aria-label={item.title}
                  isActive={item.isActive}
                  render={<a href={item.url} />}
                >
                  {item.icon}
                  <span>{item.title}</span>
                </SidebarMenuButton>
                {item.items?.length ? (
                  <>
                    <CollapsibleTrigger
                      render={<SidebarMenuAction className="category-toggle" />}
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
        </CollapsibleContent>
      </Collapsible>
    </SidebarGroup>
  );
}

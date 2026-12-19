import { CircleHelp, MessageCircle, Plus } from "lucide-react";
import React from "react";
import type { JSX } from "react";

import { AccountMenu } from "@/app/layouts/AppSidebar/components/AccountMenu";
import { CategoryMenu } from "@/app/layouts/AppSidebar/components/CategoryMenu";
import { navigationLinks } from "@/app/layouts/AppSidebar/contents/navigation-links";
import type { AppSidebarProps } from "@/app/layouts/AppSidebar/types/app-sidebar-props.types";
import type { NavLink } from "@/app/layouts/AppSidebar/types/nav-link.types";
import { categories } from "@/core/contents/categories";
import { categoryPresentation } from "@/core/contents/category-presentation";
import type { CategoryDefinition } from "@/core/models/types/category-definition.types";
import { logoUrl } from "@/shared/contents/logo-url";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/ui/sidebar";

export function AppSidebar({ page, isSignedIn }: AppSidebarProps): JSX.Element {
  const { path, category } = page;
  const { isMobile } = useSidebar();

  const isActive = (href: string): boolean =>
    href === "/"
      ? page.home
      : href === "/browse/"
        ? path.startsWith("/browse") && !category
        : path === href;

  const buildSection = (
    kind: keyof typeof categoryPresentation,
    rows: CategoryDefinition[]
  ) => ({
    title: categoryPresentation[kind][1],
    icon: React.createElement(categoryPresentation[kind][0]),
    url: "/" + rows[0][1],
    isActive: rows.includes(category),
    items: rows.map((categoryItem) => ({
      title: categoryItem[2],
      url: "/" + categoryItem[1],
      isActive: category === categoryItem,
    })),
  });

  const renderNavLink = ([href, label, Icon]: NavLink) => (
    <SidebarMenuItem key={href}>
      <SidebarMenuButton
        isActive={
          isActive(href) || (href === "/search/" && page.search != null)
        }
        render={
          <a
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
          />
        }
      >
        <Icon />
        <span>{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  const renderCategory = ([, slug, label, kind]: CategoryDefinition) =>
    renderNavLink(["/" + slug, label, categoryPresentation[kind][0]]);

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<a href="/" />}
            >
              <img
                src={logoUrl}
                alt=""
                width="30"
                height="30"
              />
              <div className="brand-label flex flex-col text-left">
                <span className="font-semibold">Rutor</span>
                <span className="caption">rutor.info</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Обзор</SidebarGroupLabel>
          <SidebarMenu>{navigationLinks.map(renderNavLink)}</SidebarMenu>
        </SidebarGroup>
        <CategoryMenu
          items={[
            buildSection("film", categories.slice(0, 3)),
            buildSection("series", categories.slice(3, 5)),
          ]}
          path={path}
        >
          {[8, 9, 10, 11, 6, 7, 5].map((position) =>
            renderCategory(categories[position])
          )}
          {categories.slice(12).map(renderCategory)}
        </CategoryMenu>
        <SidebarGroup className="mt-auto">
          <SidebarMenu>
            {isMobile && renderNavLink(["/upload.php", "Залить раздачу", Plus])}
            {renderNavLink(["/jabber.php", "Чат", MessageCircle])}
            {renderNavLink(["/torrent/145012", "Помощь", CircleHelp])}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <AccountMenu
        isSignedIn={isSignedIn}
        isMobile={isMobile}
      />
    </Sidebar>
  );
}

import React from "react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupAction,
  SidebarMenuAction,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  Avatar,
  AvatarFallback,
  useSidebar,
} from "./index";
import {
  House,
  Flame,
  Layers,
  MessagesSquare,
  Search,
  MessageCircle,
  CircleHelp,
  Settings,
  ChevronRight,
  Ellipsis,
  ChevronsUpDown,
  UserRound,
  LogIn,
  LogOut,
  Plus,
  LayoutGrid,
} from "lucide-react";
import { categories, types } from "../data";
import { NavMain } from "./nav-main";
import logo from "../logo.svg";
export const logoURL =
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logo);
export function AppSidebar({ page, account, settings }) {
  const { path, category } = page;
  const { isMobile, setOpenMobile } = useSidebar();
  const active = (href) =>
    href === "/"
      ? page.home
      : href === "/browse/"
        ? path.startsWith("/browse") && !category
        : path === href;
  const items = [
    ["/", "Главная", House],
    ["/top", "Топ раздач", Flame],
    ["/browse/", "Все раздачи", Layers],
    ["/search/", "Поиск", Search],
    ["/latest_comments", "Комментарии", MessagesSquare],
  ];
  const section = (k, rows) => ({
    title: types[k][1],
    icon: React.createElement(types[k][0]),
    url: "/" + rows[0][1],
    isActive: rows.includes(category),
    items: rows.map((r) => ({
      title: r[2],
      url: "/" + r[1],
      isActive: category === r,
    })),
  });
  const navLink = ([href, label, I]) => (
    <SidebarMenuItem key={href}>
      <SidebarMenuButton
        isActive={active(href) || (href === "/search/" && page.search != null)}
        render={
          <a href={href} aria-current={active(href) ? "page" : undefined} />
        }
      >
        <I />
        <span>{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
  const single = ([id, slug, label, kind]) =>
    navLink(["/" + slug, label, types[kind][0]]);
  const configure = () => {
    setOpenMobile(false);
    settings();
  };
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<a href="/" />}>
              <img src={logoURL} alt="" width="32" height="32" />
              <div className="grid flex-1 text-left leading-tight">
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
          <SidebarMenu>{items.map(navLink)}</SidebarMenu>
        </SidebarGroup>
        <NavMain
          items={[
            section("film", categories.slice(0, 3)),
            section("series", categories.slice(3, 5)),
          ]}
          current={category}
          path={path}
        >
          {[8, 9, 10, 11, 6, 7, 5].map((i) => single(categories[i]))}
          <Collapsible
            defaultOpen={categories.slice(12).includes(category)}
            render={<SidebarMenuItem />}
          >
            <CollapsibleTrigger render={<SidebarMenuButton />}>
              <Ellipsis />
              <span>Ещё</span>
              <ChevronRight className="ms-auto" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenu>{categories.slice(12).map(single)}</SidebarMenu>
            </CollapsibleContent>
          </Collapsible>
        </NavMain>
        <SidebarGroup className="mt-auto">
          <SidebarMenu>
            {isMobile && navLink(["/upload.php", "Залить раздачу", Plus])}
            {navLink(["/jabber.php", "Чат", MessageCircle])}
            {navLink(["/torrent/145012", "Помощь", CircleHelp])}
            <SidebarMenuItem>
              <SidebarMenuButton onClick={configure}>
                <Settings />
                <span>Настройки</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
                <Avatar>
                  <AvatarFallback>
                    <UserRound />
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 leading-tight">
                  <span className="font-medium">
                    {account ? "Мой профиль" : "Гость"}
                  </span>
                  <span className="caption">
                    {account ? "Аккаунт Rutor" : "Войти в аккаунт"}
                  </span>
                </div>
                <ChevronsUpDown />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side={isMobile ? "top" : "right"}
                align="end"
                className="w-48"
              >
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    render={
                      <a href={account ? "/profile.php" : "/users.php"} />
                    }
                    nativeButton={false}
                  >
                    <LogIn />
                    {account ? "Профиль" : "Войти"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={configure}>
                    <Settings />
                    Настройки
                  </DropdownMenuItem>
                  {account && (
                    <DropdownMenuItem
                      render={<a href="/users.php?logout" />}
                      nativeButton={false}
                    >
                      <LogOut />
                      Выйти
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

import { ChevronsUpDown, LogIn, LogOut, UserRound } from "lucide-react";
import type { JSX } from "react";

import type { AccountMenuProps } from "@/app/layouts/AppSidebar/components/AccountMenu/types/account-menu-props.types";
import { Avatar, AvatarFallback } from "@/shared/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/shared/ui/sidebar";

export function AccountMenu({
  isSignedIn,
  isMobile,
}: AccountMenuProps): JSX.Element {
  return (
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
                  {isSignedIn ? "Мой профиль" : "Гость"}
                </span>
                <span className="caption">
                  {isSignedIn ? "Аккаунт Rutor" : "Войти в аккаунт"}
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
                    <a href={isSignedIn ? "/profile.php" : "/users.php"} />
                  }
                  nativeButton={false}
                >
                  <LogIn />
                  {isSignedIn ? "Профиль" : "Войти"}
                </DropdownMenuItem>

                {isSignedIn && (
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
  );
}

import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown, LogIn, LogOut, UserRound } from "lucide-react";
import type { JSX } from "react";

import type { AccountMenuProps } from "@/app/layouts/AppSidebar/components/AccountMenu/types/account-menu-props.types";
import { fetchProfileName } from "@/features/account";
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
  nickname,
}: AccountMenuProps): JSX.Element {
  const { data: name } = useQuery({
    queryKey: ["profile-name"],
    queryFn: ({ signal }) => fetchProfileName(signal),
    enabled: isSignedIn && !nickname,
    staleTime: Infinity,
    retry: false,
  });

  return (
    <SidebarFooter>
      <SidebarSeparator />
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
              <div className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate font-medium">
                  {isSignedIn ? nickname || name || "Мой профиль" : "Гость"}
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
                  {isSignedIn ? <UserRound /> : <LogIn />}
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

import { Flame, House, Layers, MessagesSquare, Search } from "lucide-react";

import type { NavLink } from "@/app/layouts/AppSidebar/types/nav-link.types";

export const navigationLinks: NavLink[] = [
  ["/", "Главная", House],
  ["/top", "Топ раздач", Flame],
  ["/browse/", "Все раздачи", Layers],
  ["/search/", "Поиск", Search],
  ["/latest_comments", "Комментарии", MessagesSquare],
];

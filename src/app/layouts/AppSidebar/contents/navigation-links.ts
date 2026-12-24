import { Flame, House, Layers, MessagesSquare } from "lucide-react";

import type { NavLink } from "@/app/layouts/AppSidebar/types/nav-link.types";

export const navigationLinks: NavLink[] = [
  ["/", "Главная", House],
  ["/top", "Топ раздач", Flame],
  ["/browse/", "Все раздачи", Layers],
  ["/latest_comments", "Комментарии", MessagesSquare],
];

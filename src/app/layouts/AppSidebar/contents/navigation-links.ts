import { MessagesSquare } from "lucide-react";
import { Flame, House, Layers } from "@/shared/ui/icons";

import type { NavLink } from "@/app/layouts/AppSidebar/types/nav-link.types";

export const navigationLinks: NavLink[] = [
  ["/", "Главная", House],
  ["/top", "Топ раздач", Flame],
  ["/browse/", "Все раздачи", Layers],
  ["/latest_comments", "Комментарии", MessagesSquare],
];

import { FolderUp, MessagesSquare } from "lucide-react";
import {
  Bookmark,
  Globe,
  MessageCircle,
  MessageSquareText,
} from "@/shared/ui/icons";

export const profileSections = {
  uploads: {
    label: "Все мои раздачи",
    icon: FolderUp,
    empty: "Здесь появятся ваши раздачи",
    note: "В этом списке видны все ваши публикации, даже если на них скрыт ник.",
  },
  publications: {
    label: "Раздачи с открытым ником",
    icon: Globe,
    empty: "Публичных раздач не найдено",
    note: "Здесь отображаются раздачи, в которых указан ник автора.",
  },
  bookmarks: {
    label: "Закладки",
    icon: Bookmark,
    empty: "Пока нет закладок",
    note: "Откройте раздачу и нажмите «В закладки» под статистикой. Можно сохранить до 100 раздач.",
  },
  comments: {
    label: "Мои комментарии",
    icon: MessageSquareText,
    empty: "Комментариев пока нет",
    note: "Здесь появятся сообщения, которые вы оставите под раздачами.",
  },
  upload_comments: {
    label: "Комментарии к моим раздачам",
    icon: MessagesSquare,
    empty: "Ваши раздачи пока не обсуждали",
    note: "Новые комментарии к вашим раздачам появятся здесь.",
  },
  bookmark_comments: {
    label: "Комментарии к закладкам",
    icon: MessageCircle,
    empty: "В закладках пока нет обсуждений",
    note: "Здесь появятся комментарии к сохранённым раздачам.",
  },
} as const;

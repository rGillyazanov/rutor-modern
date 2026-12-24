import {
  Boxes,
  Film,
  Gamepad2,
  Globe2,
  MonitorPlay,
  Music2,
  Smile,
  Telescope,
  Tv,
} from "lucide-react";
import {
  BookOpen,
  Clapperboard,
  Coffee,
  Folder,
  Sparkles,
  Trophy,
} from "@/shared/ui/icons";

export const categoryPresentation = {
  film: [Film, "Фильмы", "blue"],
  series: [Tv, "Сериалы", "violet"],
  tv: [MonitorPlay, "Телевидение", "indigo"],
  audio: [Music2, "Музыка", "pink"],
  game: [Gamepad2, "Игры", "green"],
  book: [BookOpen, "Книги", "amber"],
  soft: [Boxes, "Софт", "cyan"],
  sport: [Trophy, "Спорт", "amber"],
  cartoon: [Clapperboard, "Мультфильмы", "amber"],
  anime: [Sparkles, "Аниме", "pink"],
  docs: [Telescope, "Научно-популярные", "cyan"],
  home: [Coffee, "Дом и быт", "amber"],
  fun: [Smile, "Юмор", "green"],
  foreign: [Globe2, "Иностранные релизы", "blue"],
  other: [Folder, "Другое", "neutral"],
} as const;

import type { CategoryDefinition } from "@/core/models/types/category-definition.types";

export const categories: CategoryDefinition[] = [
  [1, "kino", "Зарубежные фильмы", "film"],
  [5, "nashe_kino", "Наши фильмы", "film"],
  [12, "nauchno_popularnoe", "Научно-популярные", "docs"],
  [4, "seriali", "Зарубежные сериалы", "series"],
  [16, "nashi_seriali", "Наши сериалы", "series"],
  [6, "tv", "Телевидение", "tv"],
  [7, "multiki", "Мультфильмы", "cartoon"],
  [10, "anime", "Аниме", "anime"],
  [2, "audio", "Музыка", "audio"],
  [8, "games", "Игры", "game"],
  [9, "soft", "Софт", "soft"],
  [11, "knigi", "Книги", "book"],
  [13, "sport", "Спорт и здоровье", "sport"],
  [15, "jumor", "Юмор", "fun"],
  [14, "byt", "Дом и быт", "home"],
  [17, "inostrannoe", "Иностранные релизы", "foreign"],
  [3, "other", "Другое", "other"],
];

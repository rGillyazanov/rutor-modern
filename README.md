# Rutor Modern

<!-- release-badges:start -->

[![Скачать Rutor Modern](https://img.shields.io/badge/Скачать-v1.1.6-2563eb?logo=googlechrome&logoColor=white)](https://github.com/rGillyazanov/rutor-modern/releases/download/v1.1.6/Rutor-Modern.zip)
[![Тесты Vitest](https://img.shields.io/badge/Vitest-139_тестов-31783e?logo=vitest)](#разработка)
[![Покрытие строк](https://img.shields.io/badge/Покрытие_строк-100%25-31783e)](#разработка)
[![Отчёт VirusTotal для Rutor-Modern.zip v1.1.6 — 0 из 64](https://img.shields.io/badge/VirusTotal-0%2F64-31783e?logo=virustotal&logoColor=white)](https://www.virustotal.com/gui/file/80b6203aafcdd1a27cd4a351113e87092a0733b8f1ca6bca78b579d3c6a23b91/detection)

<!-- release-badges:end -->

![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232a?logo=react)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-18181b?logo=shadcnui)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0f172a?logo=tailwindcss)
![TanStack Query и Virtual](https://img.shields.io/badge/TanStack-Query_·_Virtual-c2410c)
![Motion](https://img.shields.io/badge/Motion-242424?logo=framer)
![Biome](https://img.shields.io/badge/Biome-164e63?logo=biome)
![Prettier](https://img.shields.io/badge/Prettier-242424?logo=prettier)

Расширение для Chrome меняет оформление [rutor.info](https://rutor.info/). В компактной таблице видны формат, размер, дата и число участников. Можно переключиться на карточки, раскрыть фильтры или выбрать тёмную тему.

[Релизы](https://github.com/rGillyazanov/rutor-modern/releases) · [Отчёт VirusTotal для v1.1.6](https://www.virustotal.com/gui/file/80b6203aafcdd1a27cd4a351113e87092a0733b8f1ca6bca78b579d3c6a23b91/detection) · [Что изменилось](CHANGELOG.md) · [Сообщить об ошибке](https://github.com/rGillyazanov/rutor-modern/issues)

![Главная страница в светлой теме](screenshots/preview.png)

## Установка

1. Распакуйте [готовое расширение](https://github.com/rGillyazanov/rutor-modern/releases/latest/download/Rutor-Modern.zip) в постоянную папку.
2. Откройте `chrome://extensions` и включите **Режим разработчика**.
3. Нажмите **Загрузить распакованное расширение** и выберите папку с `manifest.json`.
4. Обновите открытые страницы Rutor. Через значок расширения можно менять тему, плотность строк и возвращать исходное оформление.

Для обновления распакуйте свежий ZIP поверх файлов в той же папке. Нажмите кнопку обновления на карточке расширения и перезагрузите страницы сайта.

## Навигация и поиск

- Нажмите `/`, чтобы перейти к поиску. Кнопка справа от поля открывает расширенный поиск.
- Нажатие на название категории открывает раздел, стрелка раскрывает вложенные пункты. В каталоге можно найти жанр, автора или релиз-группу.
- Фильтры над таблицей применяются к текущей странице. Для поиска по всему сайту используйте расширенную форму.
- В карточке раздачи есть описание, размер, оценка, сиды, личи, связанные публикации и обсуждение. Список файлов загружается при раскрытии.
- В MediaInfo откройте спойлер, чтобы прочитать параметры по разделам или скопировать отчёт. Для полной даты наведите курсор на время публикации.

## Скачать позже

Нажмите кнопку с часами в списке или «Скачать позже» на странице раздачи. Отложенные раздачи выделяются цветом. Они доступны в профиле Rutor и в меню расширения даже без авторизации на сайте. Повторное нажатие убирает раздачу из списка. Загрузка файлов автоматически не запускается.

Список хранится в текущем профиле Chrome и общий для всех аккаунтов Rutor в нём. Чтобы перенести его вместе с настройками, в меню расширения нажмите «Экспорт». В другом браузере выберите «Импорт», откройте JSON и нажмите «Применить». Настройки заменятся, а списки объединятся без дублей. JSON содержит названия, номера раздач и время добавления. Пароли, cookies и закладки сайта в него не входят.

## Снимки экрана

| Поиск                                                 | Категории                                        |
| ----------------------------------------------------- | ------------------------------------------------ |
| ![Расширенный поиск](screenshots/search.png)          | ![Каталог](screenshots/categories.png)           |
| **Сведения о раздаче**                                | **Комментарии**                                  |
| ![Сводка и связанные раздачи](screenshots/detail.png) | ![Обсуждение](screenshots/comments.png)          |
| **Фильтры**                                           | **Карточки**                                     |
| ![Фильтрация](screenshots/filters.png)                | ![Карточки в тёмной теме](screenshots/cards.png) |
| **Вход**                                              | **Регистрация**                                  |
| ![Вход](screenshots/login.png)                        | ![Регистрация](screenshots/signup.png)           |

![Новости трекера](screenshots/news.png)

![MediaInfo с разбивкой по разделам](screenshots/mediainfo.png)

![Список в тёмной теме](screenshots/night.png)

## Разрешения

Скрипты расширения работают на `rutor.info` и `www.rutor.info`. Настройки сохраняются в `chrome.storage.local`. Формы входа и регистрации отправляются непосредственно на сайт. Расширение не сохраняет пароли. Запросы списка файлов и закладок идут на тот же домен. Собственной аналитики нет.

Фоновый обработчик может запросить публичный адрес файла у `postimg.cc` или `fastpic.org`. Он не передаёт cookies или адрес раздачи.

Правила `declarativeNetRequest` блокируют сторонние скрипты, кроме библиотек сайта на cdnbunny.org и ajax.googleapis.com, и известные запросы рекламных сетей. Они ограничены доменом Rutor и остаются активны при отключении оформления. Ссылки открываются в той же вкладке. Исключение действует для кнопки «Открыть оригинал». На Rutor расширение также блокирует вызовы `window.open`, включая вызовы из собственных скриптов сайта. Для отключения всех функций выключите расширение в Chrome.

## Разработка

Нужны Node.js 24 и npm. Сборка создаёт папку `dist` для загрузки в Chrome.

```sh
npm ci
npm run build
npx playwright-core install chromium
npm run check
```

Команда `npm run check` проверяет структуру модулей, типы TypeScript, код через Biome, форматирование через Prettier и запускает тесты. Команда `npm run coverage` собирает отдельную тестовую версию и объединяет счётчики Istanbul из Chromium и модульных тестов. Порог покрытия исполняемых строк составляет 100%. В расчёт входят все файлы TypeScript в `src` на любой глубине, кроме деклараций `*.d.ts` и компонентов shadcn в `src/shared/ui`. Результат сохраняется в `coverage/lines.json`.

Переменная `CHROME_FOR_TESTING` позволяет указать путь к установленному Chrome for Testing. Vitest проверяет обработку страниц, фильтры, клавиатуру, переходы, адаптивность, формы и состояния запросов в Chromium с установленным расширением. Для браузерных тестов используются локальные ответы. Реальные учётные данные не нужны.

Интерфейс собран на React, [shadcn/ui](https://ui.shadcn.com/docs/components) (Base Nova, блоки sidebar-08, login-01 и signup-01), [Typeset](https://ui.shadcn.com/typeset), Motion, TanStack Query и Virtual. Стили изолированы в Shadow DOM. Описания и сообщения сохраняют исходную разметку и обработчики сайта. Неизвестные форматы страниц могут сохранять старое оформление.

### Где искать код

Начните с [main.ts](src/entries/main.ts). Класс [RutorExtension](src/app/rutor-extension.tsx) читает настройки, собирает данные страницы и монтирует React в Shadow DOM. Компонент [PageContent](src/app/components/PageContent/PageContent.tsx) выбирает экран по данным страницы.

| Задача                                                   | Папка                                              |
| -------------------------------------------------------- | -------------------------------------------------- |
| Запуск расширения, навигация и фоновый обработчик        | [src/entries](src/entries)                         |
| Каркас страницы, шапка и боковое меню                    | [src/app](src/app)                                 |
| Чтение разметки Rutor и восстановление исходной страницы | [src/core/site](src/core/site)                     |
| Получение оригиналов изображений                         | [src/core/media](src/core/media)                   |
| Поиск, фильтры и категории                               | [src/features/catalog](src/features/catalog)       |
| Карточка раздачи, галерея, спойлеры и комментарии        | [src/features/release](src/features/release)       |
| Общие компоненты, хуки и функции                         | [src/shared](src/shared)                           |
| Стили и файлы расширения Chrome                          | [src/styles](src/styles), [src/static](src/static) |

В каждом прикладном модуле один именованный экспорт. Для компонента используйте папку с его именем, например [ReleaseFacts](src/features/release/components/ReleaseFacts). В ней лежат `ReleaseFacts.tsx`, `types/release-facts-props.types.ts` и `index.ts` с именованным реэкспортом. Компоненты shadcn сохраняют исходную структуру для обновления через CLI.

Путь `@/` ведёт в `src/`. Импортируйте типы через `import type`. Приложение обращается к фичам через их `index.ts`. Фичи не импортируют друг друга. Для проверки границ модулей и циклов в импортах запустите `npm run check:source`.

## Автоматический выпуск

[GitHub Actions](https://github.com/rGillyazanov/rutor-modern/actions/workflows/release.yml) проверяет изменения в `main`, pull request и теги версий. Кнопка **Run workflow** запускает проверку без публикации. После `npm run check` команда `node scripts/package.mts` собирает ZIP и повторяет тесты Vitest на распакованном архиве.

1. Один раз добавьте ключ VirusTotal в [секреты Actions](https://github.com/rGillyazanov/rutor-modern/settings/secrets/actions/new) под именем `VT_API_KEY`.
2. Обновите версию в `package.json`, `package-lock.json` и `src/static/manifest.json`. Добавьте в `CHANGELOG.md` раздел `## X.Y.Z` с изменениями на русском. Отправьте коммит в `main`.
3. Создайте и отправьте тег этой версии командами `git tag vX.Y.Z` и `git push origin vX.Y.Z`.

Только отправка тега запускает публичную проверку ZIP в VirusTotal. Без ключа, при ошибке, неполном отчёте или срабатывании антивируса публикация останавливается. После устранения причины выберите **Re-run failed jobs** в GitHub Actions.

GitHub Releases получает проверенный архив, список изменений, SHA-256 и ссылку на отчёт. Для последней версии бот обновляет бейджи и ссылку в README. Повторный запуск не заменяет опубликованный архив.

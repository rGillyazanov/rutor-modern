import { Bell, LogIn, Moon, Plus, Sun, UserRound } from "@/shared/ui/icons";
import type { JSX } from "react";

import type { HeaderProps } from "@/app/layouts/Header/types/header-props.types";
import { savePreferences } from "@/core/preferences/save-preferences";
import { QuickSearch } from "@/features/catalog";
import { Fade } from "@/shared/components/Fade";
import { Hint } from "@/shared/components/Hint";
import { Button } from "@/shared/ui/button";
import { Separator } from "@/shared/ui/separator";
import {
  ThemeTogglerButton,
  ThemeTogglerButtonIcon,
} from "@/shared/ui/animated/theme-toggler";
import { SidebarTrigger } from "@/shared/ui/sidebar";

export function Header({
  page,
  preferences,
  isSignedIn,
  setNewsOpen,
  newsOpen,
}: HeaderProps): JSX.Element {
  const isDark = preferences.theme === "dark";
  const accountLabel = isSignedIn ? "Профиль" : "Войти";

  return (
    <header className="page-bar">
      <Hint
        side="bottom"
        label="Переключить меню"
      >
        <SidebarTrigger aria-label="Переключить меню" />
      </Hint>
      <Separator
        orientation="vertical"
        className="hidden sm:block"
      />
      <QuickSearch page={page} />
      <div className="ms-auto flex items-center gap-1">
        <Button
          className="hidden md:inline-flex"
          variant="ghost"
          nativeButton={false}
          render={<a href="/upload.php" />}
        >
          <Plus data-icon="inline-start" />
          Залить
        </Button>
        <Hint
          side="bottom"
          label={isDark ? "Светлая тема" : "Тёмная тема"}
        >
          {preferences.uiMode === "animate" ? (
            <ThemeTogglerButton
              variant="ghost"
              size="sm"
              className="size-8 p-0"
              theme={isDark ? "dark" : "light"}
              resolvedTheme={isDark ? "dark" : "light"}
              modes={["light", "dark"]}
              aria-label={
                isDark ? "Включить светлую тему" : "Включить тёмную тему"
              }
              setTheme={(theme) =>
                theme !== "system" && savePreferences({ theme })
              }
            >
              <ThemeTogglerButtonIcon
                light={<Moon />}
                dark={<Sun />}
              />
            </ThemeTogglerButton>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              aria-label={
                isDark ? "Включить светлую тему" : "Включить тёмную тему"
              }
              onClick={() =>
                savePreferences({ theme: isDark ? "light" : "dark" })
              }
            >
              <Fade change={preferences.theme}>
                {isDark ? <Sun /> : <Moon />}
              </Fade>
            </Button>
          )}
        </Hint>
        {!!page.news.length && (
          <Hint
            side="bottom"
            label="Новости трекера"
          >
            <Button
              variant="ghost"
              size="icon"
              aria-label="Новости трекера"
              aria-expanded={newsOpen}
              aria-controls={newsOpen ? "tracker-news" : undefined}
              className="relative"
              onClick={() => {
                window.scrollTo(0, 0);
                setNewsOpen((previous) => !previous);
                savePreferences({ readNews: page.news[0].url });
              }}
            >
              <Bell />
              {preferences.readNews !== page.news[0].url && (
                <span className="notification" />
              )}
            </Button>
          </Hint>
        )}
        <Button
          nativeButton={false}
          variant="outline"
          className="account-link ms-2"
          role="link"
          aria-label={accountLabel}
          render={<a href={isSignedIn ? "/profile.php" : "/users.php"} />}
        >
          {isSignedIn ? (
            <UserRound data-icon="inline-start" />
          ) : (
            <LogIn data-icon="inline-start" />
          )}
          <span>{accountLabel}</span>
        </Button>
      </div>
    </header>
  );
}

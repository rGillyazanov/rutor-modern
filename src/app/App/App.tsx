import { PreviewProvider } from "@/core/listing/components/ReleaseTitle/PreviewProvider";
import { useEffect, useState } from "react";
import type { JSX } from "react";

import type { AppProps } from "@/app/App/types/app-props.types";
import { BackToTop } from "@/app/components/BackToTop";
import { PageContent } from "@/app/components/PageContent";
import { TrackerNews } from "@/app/components/TrackerNews";
import { AppSidebar } from "@/app/layouts/AppSidebar";
import { Footer } from "@/app/layouts/Footer";
import { Header } from "@/app/layouts/Header";
import { savePreferences } from "@/core/preferences/save-preferences";
import { settingsStore } from "@/core/preferences/settings-store";
import { Fade } from "@/shared/components/Fade";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { SidebarInset, SidebarProvider } from "@/shared/ui/sidebar";

export function App({ preferences, host, page }: AppProps): JSX.Element {
  const [newsOpen, setNewsOpen] = useState(false);
  const [isSignedIn, setSignedIn] = useState(
    !!document.querySelector('#menu_right_side a[href*="profile"]')
  );

  useEffect(() => {
    const menu = document.querySelector("#menu_right_side");

    const syncAccount = (): void =>
      setSignedIn(!!menu?.querySelector('a[href*="profile"]'));

    const observer = new MutationObserver(syncAccount);

    if (menu) {
      observer.observe(menu, {
        childList: true,
        subtree: true,
      });
    }

    syncAccount();

    return () => observer.disconnect();
  }, []);

  return (
    <SidebarProvider
      open={preferences.sidebar}
      onOpenChange={(sidebar) => savePreferences({ sidebar })}
    >
      <Button
        className="skip"
        onClick={() => host.shadowRoot.getElementById("rm-main").focus()}
      >
        К содержимому
      </Button>
      <AppSidebar page={page} />
      <PreviewProvider>
        <SidebarInset className="min-w-0">
          <Header
            page={page}
            preferences={preferences}
            isSignedIn={isSignedIn || !!page.profile}
            setNewsOpen={setNewsOpen}
            newsOpen={newsOpen}
          />
          <div
            id="rm-main"
            tabIndex={-1}
            className="frame"
          >
            <div
              id="page-start"
              aria-hidden="true"
            />
            <Fade>
              {newsOpen && (
                <TrackerNews
                  page={page}
                  host={host}
                  setNewsOpen={setNewsOpen}
                />
              )}
            </Fade>
            {settingsStore.temporary && (
              <Alert>
                <AlertDescription>
                  Расширение обновилось. Настройки действуют только в этой
                  вкладке. Чтобы снова сохранять их, обновите страницу после
                  завершения работы.
                </AlertDescription>
              </Alert>
            )}
            <PageContent
              page={page}
              compact={preferences.compact}
            />
            <slot name="site" />
          </div>
          <Footer />
          <BackToTop host={host} />
        </SidebarInset>
      </PreviewProvider>
    </SidebarProvider>
  );
}

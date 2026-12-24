import { QueryClientProvider } from "@tanstack/react-query";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { createRoot } from "react-dom/client";

import { App } from "@/app/App";
import { documentRoot } from "@/app/document-root";
import { queryClient } from "@/app/query-client";
import type { TrackerPage } from "@/core/models/types/tracker-page.types";
import type { Preferences } from "@/core/preferences/types/preferences.types";
import { isPopup } from "@/core/preferences/is-popup";
import { settingsStore } from "@/core/preferences/settings-store";
import { accentColors } from "@/core/preferences/accent-colors";
import { attachContent } from "@/core/site/adapters/attach-content";
import { collectPage } from "@/core/site/services/collect-page";
import { PopupPage } from "@/features/popup";
import { GalleryProvider } from "@/features/release";
import { UIEngineProvider } from "@/shared/ui/mode";
import { TooltipProvider } from "@/shared/ui/tooltip";
import styles from "@/styles/tw-out.css";

export class RutorExtension {
  private host: HTMLDivElement;
  private page: TrackerPage;
  private root: ReturnType<typeof createRoot>;
  private oldLang: string;
  private viewport: HTMLMetaElement;
  private preparing = false;

  private get prefs(): Readonly<Preferences> {
    return settingsStore.current;
  }

  private fail = (error: unknown): void => {
    console.error("Rutor Modern", error);
    queueMicrotask(() => this.stop());
  };

  private stop(): void {
    if (!this.host) {
      return;
    }

    this.root?.unmount();
    this.page?.detach?.();
    this.host.remove();
    this.host = null;
    this.root = null;
    this.page = null;
    this.viewport?.remove();
    this.viewport = null;
    documentRoot.removeAttribute("data-rm");

    if (!this.oldLang) {
      documentRoot.removeAttribute("lang");
    }
  }

  private async mount(): Promise<void> {
    if (!isPopup) {
      this.preparing = true;

      const page = await collectPage();

      if (!page || !this.prefs.enabled) {
        return;
      }

      this.page = page;

      if (!document.querySelector("meta[name=viewport]")) {
        this.viewport = document.createElement("meta");
        this.viewport.name = "viewport";
        this.viewport.content = "width=device-width, initial-scale=1";
        document.head.append(this.viewport);
      }
    }

    this.oldLang = documentRoot.lang;
    documentRoot.lang = this.oldLang || "ru";
    this.host = document.createElement("div");
    this.host.id = "rm-root";

    const shadow = this.host.attachShadow({ mode: "open" });
    const sheet = new CSSStyleSheet();

    sheet.replaceSync(styles);
    shadow.adoptedStyleSheets = [sheet];

    const container = document.createElement("div");

    shadow.append(container);
    this.root = createRoot(container, {
      onUncaughtError: this.fail,
    });
    document.body.prepend(this.host);

    if (!isPopup) {
      attachContent(this.page, this.host);
    }
  }

  private applyTheme(): void {
    if (
      documentRoot.dataset.rm &&
      documentRoot.dataset.rm !== this.prefs.theme
    ) {
      const container = this.host;

      container.toggleAttribute("data-theme-swap", true);
      requestAnimationFrame(() => {
        void container.offsetWidth;
        requestAnimationFrame(() =>
          container.removeAttribute("data-theme-swap")
        );
      });
    }

    const { accent, theme } = this.prefs;
    const palette = accentColors[accent as keyof typeof accentColors];
    this.host.dataset.accent = accent;
    this.host.dataset.uiMode = this.prefs.uiMode;
    this.host.style.setProperty("--chosen", palette[theme === "dark" ? 2 : 1]);
    documentRoot.dataset.rm = theme;
    this.host.classList.toggle("dark", this.prefs.theme === "dark");
  }

  private async render(): Promise<void> {
    if (this.preparing) {
      return;
    }

    try {
      if (!this.prefs.enabled && !isPopup) {
        this.stop();

        return;
      }

      if (!this.host) {
        await this.mount();
      }

      if (!this.host) {
        return;
      }

      this.applyTheme();
      this.root.render(
        <QueryClientProvider client={queryClient}>
          <LazyMotion features={domAnimation}>
            <MotionConfig reducedMotion="user">
              <UIEngineProvider
                animated={this.prefs.uiMode === "animate"}
                theme={this.prefs.theme}
              >
                <TooltipProvider delay={350}>
                  {isPopup ? (
                    <PopupPage preferences={this.prefs} />
                  ) : (
                    <GalleryProvider>
                      <App
                        host={this.host}
                        page={this.page}
                        preferences={this.prefs}
                      />
                    </GalleryProvider>
                  )}
                </TooltipProvider>
              </UIEngineProvider>
            </MotionConfig>
          </LazyMotion>
        </QueryClientProvider>
      );
    } catch (error) {
      this.fail(error);
    } finally {
      this.preparing = false;
    }
  }

  async start(): Promise<void> {
    try {
      await settingsStore.load();
      settingsStore.watch(() => {
        void this.render();
      });
      await this.render();
    } catch (error) {
      if (!/Extension context invalidated/i.test(String(error)))
        this.fail(error);
    } finally {
      documentRoot.removeAttribute("data-rm-loading");
      documentRoot.removeAttribute("data-rm-night-start");
    }
  }
}

import { memo } from "react";
import type { JSX } from "react";

import type { PageContentProps } from "@/app/components/PageContent/types/page-content-props.types";
import { savePreferences } from "@/core/preferences/save-preferences";
import { AccountPage } from "@/features/account";
import { AdvancedSearch, Directory, SearchResults } from "@/features/catalog";
import { ContactPage } from "@/features/contact";
import { Comments, ReleaseOverview } from "@/features/release";
import { EmptyState } from "@/shared/components/EmptyState";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";

export const PageContent = memo(function PageContent({
  page,
  view,
  compact,
}: PageContentProps): JSX.Element {
  if (page.groups.length) {
    return (
      <SearchResults
        page={page}
        view={view}
        compact={compact}
        save={savePreferences}
      />
    );
  }

  if (page.catalog) {
    return <Directory catalog={page.catalog} />;
  }

  if (page.auth) {
    return <AccountPage forms={page.auth} />;
  }

  if (page.contact) {
    return <ContactPage notes={page.contact} />;
  }

  if (page.filter) {
    return (
      <>
        <h1>{page.search != null ? "Расширенный поиск" : "Все раздачи"}</h1>
        <AdvancedSearch page={page} />
        {page.empty && (
          <EmptyState
            title="Раздач не найдено"
            note="Попробуйте другие слова или измените категорию."
          />
        )}
      </>
    );
  }

  if (page.info || page.messages) {
    return (
      <>
        {page.info && (
          <ReleaseOverview
            info={page.info}
            title={page.title}
          />
        )}
        {page.messages && <Comments page={page} />}
      </>
    );
  }

  return (
    <>
      <h1>{page.title}</h1>
      {page.chat && (
        <Alert>
          <AlertTitle>Чат работает на отдельном сайте</AlertTitle>
          <AlertDescription>
            Если браузер не загрузил чат, откройте его по{" "}
            <a
              href={page.chat}
              rel="noopener noreferrer"
            >
              ссылке Rutor
            </a>
            .
          </AlertDescription>
        </Alert>
      )}
    </>
  );
});

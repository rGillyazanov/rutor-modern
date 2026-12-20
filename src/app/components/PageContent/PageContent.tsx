import { memo } from "react";
import type { JSX } from "react";

import type { PageContentProps } from "@/app/components/PageContent/types/page-content-props.types";
import { savePreferences } from "@/core/preferences/save-preferences";
import {
  AccountPage,
  UploadPage,
  ProfilePage,
  ProfileActivity,
  profileSections,
} from "@/features/account";
import { AdvancedSearch, Directory, SearchResults } from "@/features/catalog";
import { ContactPage } from "@/features/contact";
import {
  BbGuide,
  CommentEditor,
  Comments,
  ReleaseEditor,
  WordFilter,
  ReleaseOverview,
} from "@/features/release";
import { EmptyState } from "@/shared/components/EmptyState";
import { Button } from "@/shared/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/ui/collapsible";

export const PageContent = memo(function PageContent({
  page,
  view,
  compact,
}: PageContentProps): JSX.Element {
  if (page.upload) return <UploadPage model={page.upload} />;
  if (page.edit) return <ReleaseEditor model={page.edit} />;
  if (page.words) return <WordFilter words={page.words} />;
  if (page.examples) return <BbGuide examples={page.examples} />;
  if (page.composer) return <CommentEditor model={page.composer} />;
  if (page.profile) return <ProfilePage profile={page.profile} />;

  if (page.section) {
    const sectionPage = { ...page, title: profileSections[page.section].label };
    return (
      <ProfileActivity page={sectionPage}>
        {page.groups.length ? (
          <SearchResults
            page={sectionPage}
            view={view}
            compact={compact}
            save={savePreferences}
          />
        ) : page.messages?.length ? (
          <Comments page={sectionPage} />
        ) : page.filter ? (
          <Collapsible>
            <CollapsibleTrigger
              render={
                <Button
                  size="sm"
                  variant="outline"
                />
              }
            >
              Фильтры
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-3">
              <AdvancedSearch page={page} />
            </CollapsibleContent>
          </Collapsible>
        ) : null}
      </ProfileActivity>
    );
  }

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

  if (page.path === "/jabber.php") {
    return (
      <Button
        role="link"
        nativeButton={false}
        render={<a href="/" />}
        className="self-start"
      >
        На главную
      </Button>
    );
  }

  return <h1>{page.title}</h1>;
});

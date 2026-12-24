import { ArrowLeft, LockKeyhole } from "@/shared/ui/icons";
import type { JSX } from "react";

import { profileSections } from "@/features/account/contents/profile-sections";
import type { ProfileActivityProps } from "@/features/account/pages/ProfileActivity/types/profile-activity-props.types";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/ui/empty";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/shared/ui/pagination";

export function ProfileActivity({
  page,
  children,
}: ProfileActivityProps): JSX.Element {
  const { section, sectionPager } = page;
  const { empty, note, icon: Icon } = profileSections[section];

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="ghost"
          role="link"
          nativeButton={false}
          render={<a href="/profile.php" />}
        >
          <ArrowLeft data-icon="inline-start" />
          Мой профиль
        </Button>
        {section === "uploads" && (
          <Badge variant="secondary">
            <LockKeyhole data-icon="inline-start" />
            Только для вас
          </Badge>
        )}
      </div>
      {page.empty ? (
        <>
          <h1>{page.title}</h1>
          {children}
          <Empty className="flex-none border py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon />
              </EmptyMedia>
              <EmptyTitle>{empty}</EmptyTitle>
              <EmptyDescription>{note}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                role="link"
                nativeButton={false}
                render={
                  <a
                    href={section === "uploads" ? "/upload.php" : "/browse/"}
                  />
                }
                size="sm"
              >
                {section === "uploads" ? "Залить раздачу" : "Открыть каталог"}
              </Button>
            </EmptyContent>
          </Empty>
        </>
      ) : (
        children
      )}
      {sectionPager && (
        <Pagination aria-label="Страницы профиля">
          <PaginationContent>
            {sectionPager.previous && (
              <PaginationItem>
                <PaginationPrevious
                  href={sectionPager.previous}
                  text="Предыдущая"
                  aria-label="Предыдущая страница"
                />
              </PaginationItem>
            )}
            {sectionPager.next && (
              <PaginationItem>
                <PaginationNext
                  href={sectionPager.next}
                  text="Следующая"
                  aria-label="Следующая страница"
                />
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      )}
    </>
  );
}

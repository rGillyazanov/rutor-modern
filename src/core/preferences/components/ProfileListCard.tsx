import type { JSX } from "react";

import { isPopup } from "@/core/preferences/is-popup";
import type { ProfileListCardProps } from "@/core/preferences/types/profile-list-card-props.types";
import { cn } from "@/shared/lib/cn";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Separator } from "@/shared/ui/separator";

export function ProfileListCard({
  title,
  icon: Icon,
  count,
  className,
  children,
}: ProfileListCardProps): JSX.Element {
  return (
    <Card
      className={cn(className, isPopup ? "gap-0 py-0 ring-0" : "min-w-0 gap-2")}
      size="sm"
    >
      {!isPopup && (
        <>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon className="size-4 text-muted-foreground" />
              <h2>{title}</h2>
              <Badge variant="secondary">{count}</Badge>
            </CardTitle>
          </CardHeader>
          <Separator />
        </>
      )}
      <CardContent
        className={
          isPopup
            ? "flex h-64 [scrollbar-width:thin] flex-col divide-y overflow-y-auto overscroll-contain px-0"
            : "px-1.5"
        }
      >
        {children}
      </CardContent>
    </Card>
  );
}

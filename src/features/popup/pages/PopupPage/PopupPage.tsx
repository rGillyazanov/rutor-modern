import { ExternalLink } from "lucide-react";
import type { JSX } from "react";

import { LaterList } from "@/core/later/components/LaterList";
import { AppearanceOptions } from "@/features/popup/components/AppearanceOptions";
import { ProfileTransfer } from "@/features/popup/components/ProfileTransfer";
import type { PopupPageProps } from "@/features/popup/pages/PopupPage/types/popup-page-props.types";
import { logoUrl } from "@/shared/contents/logo-url";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";

export function PopupPage({ preferences }: PopupPageProps): JSX.Element {
  return (
    <Card className="popup">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Avatar>
            <AvatarImage src={logoUrl} />
            <AvatarFallback>R</AvatarFallback>
          </Avatar>
          Rutor Modern
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <AppearanceOptions preferences={preferences} />
        <LaterList />
        <ProfileTransfer preferences={preferences} />
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          variant="outline"
          nativeButton={false}
          render={
            <a
              href="https://rutor.info/"
              target="_blank"
              rel="noopener"
            />
          }
        >
          Открыть Rutor
          <ExternalLink data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  );
}

import { ReleaseUpdate } from "@/features/popup/components/ReleaseUpdate";
import { ExternalLink } from "@/shared/ui/icons";
import { SeriesList } from "@/core/series/components/SeriesList";
import { useSyncExternalStore, type JSX } from "react";

import { LaterList } from "@/core/later/components/LaterList";
import { laterStore } from "@/core/later/later-store";
import { AppearanceOptions } from "@/features/popup/components/AppearanceOptions";
import { ProfileTransfer } from "@/features/popup/components/ProfileTransfer";
import type { PopupPageProps } from "@/features/popup/pages/PopupPage/types/popup-page-props.types";
import { logoUrl } from "@/shared/contents/logo-url";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { Separator } from "@/shared/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/ui/tabs";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";

export function PopupPage({ preferences }: PopupPageProps): JSX.Element {
  const count = useSyncExternalStore(
    laterStore.subscribe,
    () => laterStore.getItems().length
  );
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
        <ReleaseUpdate />
      </CardHeader>
      <CardContent>
        <Tabs
          defaultValue="settings"
          className="gap-4"
        >
          <TabsList className="w-full [&>button]:px-1 [&>button]:text-xs">
            <TabsTrigger value="settings">Настройки</TabsTrigger>
            <TabsTrigger value="later">
              Скачать позже<Badge variant="secondary">{count}</Badge>
            </TabsTrigger>
            <TabsTrigger value="series">Сериалы</TabsTrigger>
          </TabsList>
          <TabsContent value="series">
            <SeriesList />
          </TabsContent>
          <TabsContent
            value="settings"
            className="flex min-h-64 flex-col gap-4"
          >
            <AppearanceOptions preferences={preferences} />
            <Separator />
            <ProfileTransfer preferences={preferences} />
          </TabsContent>
          <TabsContent
            value="later"
            keepMounted
          >
            <LaterList />
          </TabsContent>
        </Tabs>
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

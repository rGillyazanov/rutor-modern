import { useQuery } from "@tanstack/react-query";
import { Pencil } from "@/shared/ui/icons";
import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button";

export function EditAction() {
  const [href, setHref] = useState("");

  useEffect(() => {
    const actions = document.getElementById("cem");
    const id = location.pathname.match(/^\/torrent\/(\d+)(?:\/|$)/)?.[1];
    if (!actions || !id) return;

    const sync = () => {
      const edit = Array.from(
        actions.querySelectorAll<HTMLAnchorElement>("a[href]")
      ).find(
        (link) =>
          link.origin === location.origin &&
          link.pathname === "/edit.php" &&
          link.search === "?edit=" + id
      );
      setHref(edit?.href ?? "");
    };

    sync();

    // Rutor appends account actions after the comment panel has loaded.
    const observer = new MutationObserver(sync);
    observer.observe(actions, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["href"],
    });
    return () => observer.disconnect();
  }, []);

  const access = useQuery({
    enabled: !!href,
    queryKey: ["can-edit", href],
    retry: false,
    staleTime: 60000,
    queryFn: async ({ signal }) => {
      const response = await fetch(href, {
        credentials: "same-origin",
        redirect: "error",
        signal,
      });
      if (!response.ok) return false;
      const template = document.createElement("template");
      template.innerHTML = await response.text();
      const page =
        template.content.querySelector("#content") ?? template.content;
      return (
        !page.querySelector(".error,.captcha,[role=alert]") &&
        [
          'form[method="post" i]',
          "input[name]:not([type]),input[type=text]",
          "textarea[name]",
          "select#select_category",
          '[type="submit"]',
        ].every((selector) => page.querySelector(selector))
      );
    },
  });
  return href && access.data ? (
    <Button
      nativeButton={false}
      render={<a href={href} />}
      size="sm"
      variant="outline"
    >
      <Pencil />
      Редактировать
    </Button>
  ) : null;
}

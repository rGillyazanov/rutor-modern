import { Pencil } from "lucide-react";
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

  return href ? (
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

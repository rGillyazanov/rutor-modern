import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

import type { UploadControl } from "@/features/account/pages/UploadPage/types/upload-control.types";
import { UploadField } from "@/features/account/pages/UploadPage/upload-field";
import { UploadWidget } from "@/features/account/pages/UploadPage/UploadWidget";
import { DescriptionActions } from "@/features/account/pages/UploadPage/description-actions";
import { UploadPreview } from "@/features/account/pages/UploadPage/UploadPreview";
import { readUploadPreview } from "@/features/account/pages/UploadPage/read-upload-preview";
import type { UploadPreviewModel } from "@/features/account/pages/UploadPage/types/upload-preview.types";

const controls =
  "td :is(input:not([type=hidden]),textarea,select:not([multiple]),button)";

export function UploadFields({ content }: { content: Element }) {
  const [fields, setFields] = useState<UploadField[]>([]);
  const [actions, setActions] = useState<DescriptionActions>();
  const [preview, setPreview] = useState<UploadPreviewModel>();

  useLayoutEffect(() => {
    const mounted = new Map<UploadControl, UploadField>();
    const observer = new MutationObserver(refresh);

    function refresh() {
      observer.disconnect();
      setPreview(readUploadPreview(content));
      for (const [control, field] of mounted) {
        if (!content.contains(control)) {
          field.restore();
          mounted.delete(control);
        }
      }
      for (const control of content.querySelectorAll<UploadControl>(controls)) {
        if (
          mounted.has(control) ||
          control.closest("[data-rm-hidden]") ||
          (control.form && !control.form.contains(control))
        )
          continue;
        mounted.set(control, new UploadField(control));
      }
      if (content.querySelector("textarea#descr")) {
        const next = new DescriptionActions(content);
        next.hideOriginals();
        setActions(next);
      }
      content.toggleAttribute("data-upload-ready", mounted.size > 0);
      setFields([...mounted.values()]);
      observer.observe(content, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
          "disabled",
          "checked",
          "selected",
          "value",
          "style",
          "hidden",
        ],
      });
    }

    refresh();
    content.addEventListener("change", refresh);
    return () => {
      content.removeEventListener("change", refresh);
      observer.disconnect();
      for (const field of mounted.values()) field.restore();
      content.removeAttribute("data-upload-ready");
      for (const source of content.querySelectorAll("[data-upload-source]"))
        source.removeAttribute("data-upload-source");
    };
  }, [content]);

  return (
    <>
      {preview && <UploadPreview preview={preview} />}
      {fields.map((field) =>
        createPortal(
          <UploadWidget
            field={field}
            actions={field.control.id === "descr" ? actions : undefined}
          />,
          field.shadow
        )
      )}
    </>
  );
}

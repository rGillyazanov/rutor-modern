import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/shared/ui/dialog";
import { SlidersHorizontal } from "@/shared/ui/icons";
import React from "react";
import { useRef, useState } from "react";
import type { FormEvent, JSX } from "react";

import { navigate } from "@/core/navigation/navigate";
import type { QuickSearchProps } from "@/features/catalog/components/QuickSearch/types/quick-search-props.types";
import { Hint } from "@/shared/components/Hint";
import { SearchInput } from "@/shared/components/SearchInput";
import { useIsMobile } from "@/shared/hooks/use-is-mobile";
import { Field, FieldError } from "@/shared/ui/field";
import { InputGroupButton } from "@/shared/ui/input-group";

export function QuickSearch({ page }: QuickSearchProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const ref = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(page.search || "");
  const [error, setError] = useState("");

  React.useEffect(() => {
    const handleShortcut = (event: KeyboardEvent): void => {
      const element = event.composedPath()[0] as HTMLElement;

      if (
        ((event.key === "/" && !event.ctrlKey) ||
          (event.ctrlKey && (event.code === "Space" || event.key === " "))) &&
        !event.repeat &&
        !event.isComposing &&
        !event.shiftKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.defaultPrevented &&
        !element.isContentEditable &&
        !element.matches?.("input,textarea,select") &&
        !(ref.current.getRootNode() as ShadowRoot).querySelector(
          "[role=dialog],[role=listbox],[role=menu]"
        )
      ) {
        event.preventDefault();
        if (event.ctrlKey) {
          setOpen(true);
          return;
        }
        ref.current.focus();
        ref.current.select();
      }
    };

    document.addEventListener("keydown", handleShortcut);

    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (query.trim().length < 3) {
      setError("Введите хотя бы 3 символа");
    } else {
      navigate("/search/" + encodeURIComponent(query.trim()));
    }
  };

  const handleQueryChange = (text: string): void => {
    setQuery(text);
    setError("");
  };

  return (
    <search className="quick">
      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent className="sm:max-w-xl">
          <DialogTitle>Поиск раздач</DialogTitle>
          <DialogDescription className="sr-only">
            Введите название и нажмите Enter.
          </DialogDescription>
          <form onSubmit={handleSubmit}>
            <Field data-invalid={!!error}>
              <SearchInput
                quick
                label="Название раздачи"
                value={query}
                onChange={handleQueryChange}
                placeholder="Фильм, сериал или программа"
                error={error}
              />
              {error && <FieldError role="alert">{error}</FieldError>}
            </Field>
          </form>
          <a
            className="text-sm underline underline-offset-4"
            href="/search/"
          >
            Расширенный поиск
          </a>
        </DialogContent>
      </Dialog>
      <form onSubmit={handleSubmit}>
        <Field data-invalid={!!error}>
          <SearchInput
            quick
            label="Поиск раздач"
            value={query}
            inputRef={ref}
            onChange={handleQueryChange}
            placeholder={isMobile ? "Поиск…" : "Поиск раздач…"}
            error={error}
          >
            <Hint
              label="Расширенный поиск"
              side="bottom"
            >
              <InputGroupButton
                size="icon-xs"
                nativeButton={false}
                render={<a href="/search/" />}
                aria-label="Расширенный поиск"
              >
                <SlidersHorizontal />
              </InputGroupButton>
            </Hint>
          </SearchInput>
          {error && <FieldError role="alert">{error}</FieldError>}
        </Field>
      </form>
    </search>
  );
}

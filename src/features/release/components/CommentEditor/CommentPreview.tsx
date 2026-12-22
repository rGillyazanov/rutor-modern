import { useSmiles } from "@/features/release/components/CommentEditor/use-smiles";
import { commentUrl } from "@/features/release/components/CommentEditor/lib/comment-url";
import { Fragment, type ReactNode } from "react";
import { SmileIcon } from "@/features/release/components/BbGuide/SmileIcon";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/shared/ui/collapsible";
import { Button } from "@/shared/ui/button";

function preview(
  text: string,
  smiles: ReturnType<typeof useSmiles>,
  showImages: boolean,
  depth = 0
): ReactNode {
  if (depth > 8) return text;
  const tokens: string[] = [];
  let offset = 0;
  for (const match of text.matchAll(
    /\[(b|i|u|quote|url|img|ul|pre|hide|screens|color)(?:=[^\]\n]{1,4096})?\][\s\S]*?\[\/\1\]/gi
  )) {
    tokens.push(text.slice(offset, match.index), match[0]);
    offset = match.index + match[0].length;
  }
  tokens.push(text.slice(offset));
  return tokens.map((token, index) => {
    const parts = token.match(/^\[(\w+)(?:=([^\]]+))?\]([\s\S]*)\[\/\1\]$/i);
    if (!parts)
      return (
        <Fragment key={index}>
          {(smiles.pattern ? token.split(smiles.pattern) : [token]).map(
            (chunk, i) => {
              const smile = smiles.items.get(chunk);
              return smile ? (
                <span
                  key={i}
                  className="inline-flex align-middle"
                >
                  <SmileIcon item={smile} />
                </span>
              ) : (
                chunk
              );
            }
          )}
        </Fragment>
      );
    const [, tag, value, body] = parts;
    const children = /^(ul|img|pre)$/i.test(tag)
      ? null
      : preview(body, smiles, showImages, depth + 1);
    const url = commentUrl(value || body);
    switch (tag.toLowerCase()) {
      case "b":
        return <strong key={index}>{children}</strong>;
      case "i":
        return <em key={index}>{children}</em>;
      case "u":
        return <u key={index}>{children}</u>;
      case "pre":
        return (
          <pre
            key={index}
            className="my-1 overflow-auto rounded-md bg-muted p-2 text-xs"
          >
            {body}
          </pre>
        );
      case "quote":
        return (
          <blockquote
            key={index}
            className="my-1 border-s-2 border-primary/50 bg-muted/60 px-3 py-2"
          >
            <strong className="block text-xs text-muted-foreground">
              {value || "Цитата"}
            </strong>
            {children}
          </blockquote>
        );
      case "color":
        return (
          <span
            key={index}
            style={{
              color: /^(blue|green|purple|orange|gray|#[\da-f]{6})$/i.test(
                value
              )
                ? value
                : undefined,
            }}
          >
            {children}
          </span>
        );
      case "screens":
      case "hide":
        return (
          <Collapsible key={index}>
            <CollapsibleTrigger
              render={
                <Button
                  size="sm"
                  variant="outline"
                />
              }
            >
              {value ||
                (tag.toLowerCase() === "screens" ? "Скриншоты" : "Спойлер")}
            </CollapsibleTrigger>
            <CollapsibleContent>{children}</CollapsibleContent>
          </Collapsible>
        );
      case "ul":
        return (
          <ul
            key={index}
            className="list-disc ps-5"
          >
            {body
              .split("[*]")
              .filter(Boolean)
              .map((item, i) => (
                <li key={i}>{preview(item, smiles, showImages, depth + 1)}</li>
              ))}
          </ul>
        );
      case "img":
        if (showImages && url)
          return (
            <img
              key={index}
              alt="Изображение"
              referrerPolicy="no-referrer"
              src={url}
              className="inline-block max-h-48 max-w-full rounded-lg object-contain align-middle"
            />
          );
        return (
          <span
            key={index}
            className="text-muted-foreground"
          >
            Изображение · {body}
          </span>
        );
      default:
        if (url)
          return (
            <a
              key={index}
              data-rm-comment=""
              className="text-primary underline underline-offset-2"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          );
        return (
          <span
            key={index}
            title={value || body}
            className="text-primary underline"
          >
            {children}
          </span>
        );
    }
  });
}

export function CommentPreview({
  text,
  label = "Предпросмотр комментария",
  showImages = true,
}: {
  text: string;
  label?: string;
  showImages?: boolean;
}) {
  const smiles = useSmiles(text);
  return (
    <section
      aria-label={label}
      className="max-h-96 min-h-36 overflow-auto rounded-lg border p-3 text-sm leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap"
    >
      {preview(text, smiles, showImages)}
    </section>
  );
}

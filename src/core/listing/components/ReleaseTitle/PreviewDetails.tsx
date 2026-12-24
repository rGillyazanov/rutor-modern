import { useState } from "react";
import { AutoHeight } from "@animate-ui/react/primitives/effects/auto-height";
import { useAnimatedUI } from "@/shared/ui/mode";
import { Button } from "@/shared/ui/button";
import { previewSections } from "@/core/listing/services/preview-sections";
import { PreviewTable } from "@/core/listing/components/ReleaseTitle/PreviewTable";

export function PreviewDetails({ description }: { description: string }) {
  const { summary, facts, technical } = previewSections(description);
  const [expanded, setExpanded] = useState(false);
  const animated = useAnimatedUI();
  const text = summary.join("\n");
  const long = text.length > 380;
  const summaryContent = (
    <div className="text-sm leading-relaxed whitespace-pre-line">
      {long && !expanded
        ? text.slice(0, 365).replace(/\s+\S*$/, "") + "…"
        : text}
    </div>
  );
  if (!description)
    return (
      <p className="text-sm text-muted-foreground">Описание отсутствует</p>
    );
  return (
    <>
      {summary.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Описание</h3>
          {animated ? (
            <AutoHeight deps={[expanded]}>{summaryContent}</AutoHeight>
          ) : (
            summaryContent
          )}
          {long && (
            <Button
              size="sm"
              variant="link"
              className="h-auto p-0 text-xs"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Свернуть" : "Читать полностью"}
            </Button>
          )}
        </section>
      )}
      <PreviewTable
        title="Сведения"
        fields={facts}
      />
      <PreviewTable
        title="Технические данные"
        fields={technical}
      />
    </>
  );
}

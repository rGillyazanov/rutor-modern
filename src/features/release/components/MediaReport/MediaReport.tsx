import { Check, Copy } from "@/shared/ui/icons";
import { useState } from "react";
import type { JSX } from "react";

import type { MediaReportProps } from "@/features/release/components/MediaReport/types/media-report-props.types";
import { Button } from "@/shared/ui/button";

export function MediaReport({ report }: MediaReportProps): JSX.Element {
  const [state, setState] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report.plain);
      setState("Скопировано");
    } catch {
      setState("Выделите текст вручную");
    }
  };

  return (
    <div className="media-report">
      <div className="report-actions">
        <Button
          size="sm"
          variant="outline"
          onClick={copy}
        >
          {state === "Скопировано" ? <Check /> : <Copy />}
          <span aria-live="polite">{state || "Копировать отчёт"}</span>
        </Button>
      </div>
      {report.groups.map(({ name, fields }, index) => (
        <section key={index}>
          {name && <h3>{name}</h3>}
          <dl>
            {fields.map(([key, value], fieldIndex) => (
              <div key={fieldIndex}>
                {key && <dt>{key}</dt>}
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

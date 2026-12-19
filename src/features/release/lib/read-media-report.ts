import type { MediaReportData } from "@/features/release/types/media-report-data.types";
import { parseSpoilerBody } from "@/features/release/lib/parse-spoiler-body";

export function readMediaReport(raw: string): MediaReportData {
  const fragment = parseSpoilerBody(
    raw
      .replace(/<br\s*\/?>[ \t]*\r?\n?/gi, "\n")
      .replace(/<\/(?:div|p|tr)>/gi, "\n")
  );
  const plain = fragment.textContent.replaceAll("\u00a0", " ").trim();
  const groups: MediaReportData["groups"] = [];
  let group: (typeof groups)[number];

  for (let line of plain.split(/\r?\n/)) {
    line = line.trim();

    if (!line) {
      continue;
    }

    const pair = line.match(/^(.{1,84}?)\s*:\s+(.+)$/);

    if (!pair && line.length < 78 && !line.includes("://")) {
      group = {
        name: line,
        fields: [],
      };
      groups.push(group);
    } else {
      if (!group) {
        group = {
          name: "",
          fields: [],
        };
        groups.push(group);
      }

      group.fields.push(pair ? [pair[1].trim(), pair[2]] : ["", line]);
    }
  }

  return {
    plain,
    groups,
  };
}

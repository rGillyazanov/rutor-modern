import type { JSX } from "react";

import type { DateStampProps } from "@/shared/components/DateStamp/types/date-stamp-props.types";
import { Hint } from "@/shared/components/Hint";
import { parseTrackerDate } from "@/shared/lib/parse-tracker-date";

export function DateStamp({
  value,
}: DateStampProps): string | JSX.Element | null {
  const stamp = parseTrackerDate(value);

  if (!stamp) {
    return value;
  }

  return (
    <Hint label={stamp.full}>
      <time
        className="stamp"
        dateTime={stamp.iso}
      >
        {stamp.label}
      </time>
    </Hint>
  );
}

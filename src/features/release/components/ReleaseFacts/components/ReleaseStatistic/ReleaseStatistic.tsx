import type { JSX } from "react";

import { releaseFields } from "@/features/release/contents/release-fields";
import { formatVoteCount } from "@/features/release/lib/format-vote-count";
import { Hint } from "@/shared/components/Hint";
import { Badge } from "@/shared/ui/badge";
import type { ReleaseStatisticProps } from "@/features/release/components/ReleaseFacts/components/ReleaseStatistic/types/release-statistic-props.types";

export function ReleaseStatistic({
  label,
  display,
}: ReleaseStatisticProps): JSX.Element {
  const Icon = releaseFields[label as keyof typeof releaseFields];
  const shortValue =
    label === "Оценка" && /никто ещё не поставил оценку/i.test(display)
      ? "Нет оценок"
      : display.split(" (")[0];
  const rating = display.match(/^([\d.,]+) из 10\s*\((\d+)/);

  return (
    <Hint label={display}>
      <div>
        <dt>
          <Icon
            className={
              label === "Раздают"
                ? "seeds"
                : label === "Качают"
                  ? "leeches"
                  : ""
            }
          />
          {label}
        </dt>
        <dd>
          {rating ? (
            <>
              <Badge
                variant="secondary"
                className="score"
              >
                {rating[1]} из 10
              </Badge>{" "}
              <span>
                {new Intl.NumberFormat("ru").format(+rating[2])}{" "}
                {formatVoteCount(+rating[2])}
              </span>
            </>
          ) : (
            shortValue
          )}
        </dd>
      </div>
    </Hint>
  );
}

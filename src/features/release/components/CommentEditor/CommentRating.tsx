import { Star } from "@/shared/ui/icons";
import { useState, type JSX } from "react";

import { Button } from "@/shared/ui/button";
import { FieldTitle } from "@/shared/ui/field";

export function CommentRating({
  ratings,
}: {
  ratings: HTMLInputElement[];
}): JSX.Element {
  const [score, setScore] = useState(
    Math.max(
      0,
      ratings.findIndex((item) => item.checked)
    )
  );

  function choose(index: number) {
    ratings[index].checked = true;
    setScore(index);
  }

  return (
    <fieldset
      className="mr-auto flex w-full max-w-[26rem] flex-col gap-1.5"
      aria-labelledby="score-label"
    >
      <div className="flex items-center justify-between gap-2">
        <FieldTitle id="score-label">
          <Star className="size-4 text-amber-500" />
          Оценка раздачи
        </FieldTitle>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          aria-pressed={!score}
          onClick={() => choose(0)}
        >
          Без оценки
        </Button>
      </div>
      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
        {ratings.slice(1).map((radio, index) => {
          const value = index + 1;
          return (
            <Button
              key={value}
              size="sm"
              disabled={radio.disabled}
              className="min-w-0 px-0 tabular-nums"
              aria-pressed={score === value}
              variant={score === value ? "default" : "outline"}
              onClick={() => choose(value)}
            >
              {value}
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}

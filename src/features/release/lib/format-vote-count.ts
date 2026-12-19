export function formatVoteCount(count: number): string {
  return (
    {
      one: "голос",
      few: "голоса",
      many: "голосов",
      zero: "голосов",
      two: "голоса",
      other: "голосов",
    }[new Intl.PluralRules("ru").select(Number(count))] || "голосов"
  );
}

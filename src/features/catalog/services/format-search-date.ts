export const formatSearchDate = (date: Date | undefined): string => {
  if (!date) {
    return "";
  }

  return [date.getDate(), date.getMonth() + 1, date.getFullYear()]
    .map((part) => String(part).padStart(2, "0"))
    .join(".");
};

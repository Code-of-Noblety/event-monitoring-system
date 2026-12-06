const dateOpts: Intl.DateTimeFormatOptions = {
  month: "long", day: "numeric", year: "numeric"
};

// "December 5, 2026" or "December 5, 2026 – December 6, 2026"
export function formatEventDate(startDate: string | Date, endDate?: string | Date | null): string {
  const start = new Date(startDate).toLocaleDateString("en-US", dateOpts);
  if (!endDate) { return start; }
  const e = new Date(endDate);
  if (isNaN(e.getTime())) { return start; }
  const end = e.toLocaleDateString("en-US", dateOpts);
  return start === end ? start : `${start} – ${end}`;
}

export function fullName(firstName: string, middleName: string | undefined | null, surname: string): string {
  return [firstName, middleName, surname].filter(Boolean).join(" ");
}
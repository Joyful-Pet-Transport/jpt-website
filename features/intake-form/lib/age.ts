import dayjs from "dayjs";

// "2020-03-10" -> "6 years, 8 months"
export function formatAge(
  birthDate: string,
  asOf: string = dayjs().format("YYYY-MM-DD"),
) {
  const birth = dayjs(birthDate);
  const end = dayjs(asOf);
  if (!birth.isValid() || birth.isAfter(end)) return "";

  const years = end.diff(birth, "year");
  const months = end.diff(birth.add(years, "year"), "month");

  if (years === 0 && months === 0) return "Less than 1 month";

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  return parts.join(", ");
}
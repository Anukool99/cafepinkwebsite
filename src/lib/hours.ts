import type { DayHours } from "@/lib/types";
import { formatTimeLabel } from "@/lib/reservations/availability";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function formatHoursLines(hours: DayHours[]): { days: string; hours: string }[] {
  const ordered = [1, 2, 3, 4, 5, 6, 0]
    .map((day) => hours.find((entry) => entry.day === day))
    .filter((entry): entry is DayHours => Boolean(entry));

  const lines: { days: string; hours: string }[] = [];

  for (const entry of ordered) {
    const label = DAY_LABELS[entry.day];
    const value = entry.closed
      ? "Closed"
      : `${formatTimeLabel(entry.open)} – ${formatTimeLabel(entry.close)}`;
    const previous = lines.at(-1);

    if (previous && previous.hours === value) {
      const parts = previous.days.split(" – ");
      previous.days = `${parts[0]} – ${label}`;
    } else {
      lines.push({ days: label, hours: value });
    }
  }

  return lines;
}

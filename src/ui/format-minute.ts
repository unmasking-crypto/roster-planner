const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Minutes from Monday 00:00 (ADR 0003) → "Mon 09:00". */
export function formatWeekMinute(minute: number): string {
  const day = DAYS[Math.floor(minute / 1440) % 7];
  const hh = String(Math.floor((minute % 1440) / 60)).padStart(2, "0");
  const mm = String(minute % 60).padStart(2, "0");
  return `${day} ${hh}:${mm}`;
}

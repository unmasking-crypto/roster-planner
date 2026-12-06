import { describe, expect, it } from "vitest";
import { formatWeekMinute } from "./format-minute";

describe("formatWeekMinute", () => {
  it.each([
    [0, "Mon 00:00"],
    [9 * 60 + 30, "Mon 09:30"],
    [1440 + 17 * 60, "Tue 17:00"],
    [6 * 1440 + 23 * 60 + 59, "Sun 23:59"],
  ])("%i → %s", (minute, text) => {
    expect(formatWeekMinute(minute)).toBe(text);
  });
});

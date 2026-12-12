import { describe, expect, it } from "vitest";
import { formatRelative } from "./date";

const now = new Date("2026-06-15T12:00:00Z");
const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000);

describe("formatRelative", () => {
  it.each([
    [10, "now"],
    [5 * 60, "5m"],
    [3 * 3600, "3h"],
    [2 * 86400, "2d"],
  ])("%i seconds ago is %s", (seconds, expected) => {
    expect(formatRelative(ago(seconds), now)).toBe(expected);
  });

  it("shows the date after a week, with the year only when it is not this one", () => {
    expect(formatRelative("2026-03-02T12:00:00Z", now)).toBe("Mar 2");
    expect(formatRelative("2025-03-02T12:00:00Z", now)).toBe("Mar 2, 2025");
  });
});

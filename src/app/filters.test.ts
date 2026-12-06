import { describe, expect, it } from "vitest";
import { parseFilters } from "./filters";

const roles = ["nurse", "cook"];

describe("parseFilters", () => {
  it("accepts a valid day and role", () => {
    expect(parseFilters({ day: "Wed", role: "nurse" }, roles)).toEqual({ filter: { day: "wed", roleId: "nurse" }, reset: [] });
  });

  it("treats missing or empty values as no filter", () => {
    expect(parseFilters({}, roles)).toEqual({ filter: {}, reset: [] });
    expect(parseFilters({ day: "", role: "" }, roles)).toEqual({ filter: {}, reset: [] });
  });

  it("drops invalid values, keeps valid ones and names what was reset", () => {
    expect(parseFilters({ day: "funday", role: "cook" }, roles)).toEqual({ filter: { roleId: "cook" }, reset: ["day"] });
    expect(parseFilters({ day: "mon", role: "<script>" }, roles)).toEqual({ filter: { day: "mon" }, reset: ["role"] });
  });

  it("uses the first value when a param repeats", () => {
    expect(parseFilters({ day: ["tue", "wed"] }, roles).filter).toEqual({ day: "tue" });
  });
});

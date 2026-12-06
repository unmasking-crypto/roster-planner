import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DataTable } from "./data-table/data-table";
import { Meter } from "./meter/meter";
import { ShiftBlock, WeekGrid } from "./week-grid/week-grid";

describe("view primitives", () => {
  it("Meter exposes value, range and text, and clamps the bar at 100%", () => {
    const html = renderToStaticMarkup(<Meter label="Alex hours" value={30} max={20} valueText="30h / 20h" tone="danger" />);
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-valuenow="30"');
    expect(html).toContain('aria-valuemax="20"');
    expect(html).toContain("width:100%");
    expect(html).toContain("30h / 20h");
    expect(renderToStaticMarkup(<Meter label="x" value={1} max={0} valueText="-" />)).toContain("width:0%");
  });

  it("ShiftBlock links only when given an href", () => {
    expect(renderToStaticMarkup(<ShiftBlock tone="danger" time="09:00" title="Nurse" detail="Unfilled" href="#s1" />)).toMatch(/^<a [^>]*href="#s1"/);
    expect(renderToStaticMarkup(<ShiftBlock tone="success" time="09:00" title="Alex" detail="Nurse" />)).toMatch(/^<div/);
  });

  it("WeekGrid renders a labelled list of columns", () => {
    const html = renderToStaticMarkup(
      <WeekGrid label="Week" columns={[{ key: "mon", heading: "Mon", children: "x" }]} />,
    );
    expect(html).toContain('aria-label="Week"');
    expect(html).toContain("<h3");
  });

  it("DataTable sets row ids when asked", () => {
    const html = renderToStaticMarkup(
      <DataTable caption="c" columns={[{ header: "A", cell: (r: string) => r }]} rows={["a"]} rowKey={(r) => r} rowId={(r) => `row-${r}`} empty="none" />,
    );
    expect(html).toContain('id="row-a"');
  });
});

describe("AppShell and theme", () => {
  it("nextTheme flips an explicit choice, else the OS preference", async () => {
    const { nextTheme } = await import("./app-shell/theme-toggle");
    expect(nextTheme("light", false)).toBe("dark");
    expect(nextTheme("dark", true)).toBe("light");
    expect(nextTheme(undefined, true)).toBe("dark");
    expect(nextTheme("bogus", false)).toBe("light");
  });

  it("AppShell renders skip link, labelled nav and the theme switch", async () => {
    const { AppShell } = await import("./app-shell/app-shell");
    const html = renderToStaticMarkup(
      <AppShell product="Roster" nav={[{ href: "#week", label: "Week" }]}>
        body
      </AppShell>,
    );
    expect(html).toContain('href="#content"');
    expect(html).toContain('aria-label="Sections"');
    expect(html).toContain('href="#week"');
    expect(html).toContain("Switch theme");
  });
});
